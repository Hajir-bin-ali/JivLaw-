import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch, jivlawSocket } from '../lib/api';
import { openClearCameraStream } from './camera';
import type {
  LiveGuestParticipant,
  LiveRtcSignalPayload,
  MultiGuestBoxCount,
} from '../types/jivlaw';

const RTC_ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export interface MultiGuestMediaProfile {
  width: number;
  height: number;
  frameRate: number;
  maxVideoBitrate: number;
  maxAudioBitrate: number;
}

export function getMultiGuestMediaProfile(
  boxCount: MultiGuestBoxCount,
  stageParticipantCount: number
): MultiGuestMediaProfile {
  const effectiveDensity = Math.max(boxCount, stageParticipantCount);
  if (effectiveDensity >= 9) {
    return {
      width: 240,
      height: 320,
      frameRate: 15,
      maxVideoBitrate: 150_000,
      maxAudioBitrate: 24_000,
    };
  }
  if (effectiveDensity >= 6) {
    return {
      width: 240,
      height: 320,
      frameRate: 18,
      maxVideoBitrate: 220_000,
      maxAudioBitrate: 24_000,
    };
  }
  if (effectiveDensity >= 4) {
    return {
      width: 360,
      height: 480,
      frameRate: 20,
      maxVideoBitrate: 360_000,
      maxAudioBitrate: 28_000,
    };
  }
  return {
    width: 480,
    height: 640,
    frameRate: 24,
    maxVideoBitrate: 650_000,
    maxAudioBitrate: 32_000,
  };
}

async function applySenderBandwidthBudget(
  pc: RTCPeerConnection,
  profile: MultiGuestMediaProfile
): Promise<void> {
  try {
    const senders = pc.getSenders();
    for (const sender of senders) {
      if (!sender.track) continue;
      const params = sender.getParameters();
      if (!params.encodings || params.encodings.length === 0) {
        params.encodings = [{}];
      }
      if (sender.track.kind === 'video') {
        params.encodings[0].maxBitrate = profile.maxVideoBitrate;
        params.encodings[0].maxFramerate = profile.frameRate;
        if (profile.width <= 240) {
          params.encodings[0].scaleResolutionDownBy = 1.5;
        } else {
          delete params.encodings[0].scaleResolutionDownBy;
        }
        params.degradationPreference = 'maintain-framerate';
      } else if (sender.track.kind === 'audio') {
        params.encodings[0].maxBitrate = profile.maxAudioBitrate;
      }
      await sender.setParameters(params).catch(() => undefined);
    }
  } catch {
    // Some mobile webviews disallow setParameters; safe to ignore
  }
}

export interface UseLiveMultiGuestRtcOptions {
  streamId: string | null;
  currentUserId: string | null;
  hostId: string | null;
  guests: LiveGuestParticipant[];
  boxCount: MultiGuestBoxCount;
  hostLocalStream: MediaStream | null;
  multiGuestActive: boolean;
  viewerIds?: string[];
  onMediaNotice?: (msg: string) => void;
}

export function useLiveMultiGuestRtc({
  streamId,
  currentUserId,
  hostId,
  guests,
  boxCount,
  hostLocalStream,
  multiGuestActive,
  viewerIds = [],
  onMediaNotice,
}: UseLiveMultiGuestRtcOptions) {
  const isHost = Boolean(currentUserId && hostId && currentUserId === hostId);
  const currentGuest = useMemo(
    () => (currentUserId ? guests.find((g) => g.id === currentUserId) || null : null),
    [currentUserId, guests]
  );
  const isGuest = Boolean(currentGuest);
  const isStageParticipant = isHost || isGuest;

  const [localGuestStream, setLocalGuestStream] = useState<MediaStream | null>(null);
  const [guestMicMuted, setGuestMicMuted] = useState(false);
  const [guestCamOff, setGuestCamOff] = useState(false);
  const [guestFacingMode, setGuestFacingMode] = useState<'user' | 'environment'>('user');
  const [guestMediaError, setGuestMediaError] = useState<string | null>(null);
  const [remoteStreamsVersion, setRemoteStreamsVersion] = useState(0);

  const localGuestStreamRef = useRef<MediaStream | null>(null);
  const hostLocalStreamRef = useRef<MediaStream | null>(hostLocalStream);
  hostLocalStreamRef.current = hostLocalStream;
  const onMediaNoticeRef = useRef(onMediaNotice);
  onMediaNoticeRef.current = onMediaNotice;
  const prevHostForcedMicRef = useRef(false);
  const prevHostForcedCamRef = useRef(false);

  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const remoteStreamsRef = useRef<Map<string, MediaStream>>(new Map());
  const pendingIceRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const makingOfferRef = useRef<Set<string>>(new Set());

  const stageIdsKey = useMemo(() => {
    const ids = [hostId || '', ...guests.map((g) => g.id)].filter(Boolean);
    return ids.join(',');
  }, [hostId, guests]);

  const mediaProfile = useMemo(
    () => getMultiGuestMediaProfile(boxCount, 1 + guests.length),
    [boxCount, guests.length]
  );
  const mediaProfileRef = useRef(mediaProfile);
  mediaProfileRef.current = mediaProfile;

  const activeLocalMediaStream = isHost ? hostLocalStream : isGuest ? localGuestStream : null;

  const closePeer = useCallback((peerId: string) => {
    const pc = peersRef.current.get(peerId);
    if (pc) {
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.onconnectionstatechange = null;
      try {
        pc.close();
      } catch {
        // Ignore
      }
      peersRef.current.delete(peerId);
    }
    pendingIceRef.current.delete(peerId);
    makingOfferRef.current.delete(peerId);
    if (remoteStreamsRef.current.has(peerId)) {
      remoteStreamsRef.current.delete(peerId);
      setRemoteStreamsVersion((v) => v + 1);
    }
  }, []);

  const closeAllPeers = useCallback(() => {
    for (const peerId of Array.from(peersRef.current.keys())) {
      const pc = peersRef.current.get(peerId);
      if (pc) {
        pc.onicecandidate = null;
        pc.ontrack = null;
        pc.onconnectionstatechange = null;
        try {
          pc.close();
        } catch {
          // Ignore
        }
      }
    }
    peersRef.current.clear();
    pendingIceRef.current.clear();
    makingOfferRef.current.clear();
    if (remoteStreamsRef.current.size > 0) {
      remoteStreamsRef.current.clear();
      setRemoteStreamsVersion((v) => v + 1);
    }
  }, []);

  const stopLocalGuestMedia = useCallback(() => {
    if (localGuestStreamRef.current) {
      localGuestStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore
        }
      });
      localGuestStreamRef.current = null;
    }
    setLocalGuestStream(null);
  }, []);

  const attachLocalTracksToPeer = useCallback(
    (pc: RTCPeerConnection) => {
      const localStream = isHost
        ? hostLocalStreamRef.current
        : isGuest
        ? localGuestStreamRef.current
        : null;
      if (!localStream) return;
      const existingTrackIds = new Set(
        pc
          .getSenders()
          .map((s) => s.track?.id)
          .filter(Boolean)
      );
      localStream.getTracks().forEach((track) => {
        if (!existingTrackIds.has(track.id)) {
          try {
            pc.addTrack(track, localStream);
          } catch {
            // Ignore duplicate sender
          }
        }
      });
    },
    [isGuest, isHost]
  );

  const ensurePeerConnection = useCallback(
    (peerId: string): RTCPeerConnection | null => {
      if (!streamId || !currentUserId || !peerId || peerId === currentUserId) return null;
      const existing = peersRef.current.get(peerId);
      if (existing && existing.connectionState !== 'closed' && existing.connectionState !== 'failed') {
        attachLocalTracksToPeer(existing);
        return existing;
      }
      if (existing) {
        closePeer(peerId);
      }

      if (typeof RTCPeerConnection === 'undefined') return null;
      const pc = new RTCPeerConnection({
        iceServers: RTC_ICE_SERVERS,
        iceCandidatePoolSize: 2,
      });

      attachLocalTracksToPeer(pc);
      void applySenderBandwidthBudget(pc, mediaProfileRef.current);

      pc.onicecandidate = (evt) => {
        if (evt.candidate && streamId) {
          jivlawSocket.sendRtcSignal({
            streamId,
            toUserId: peerId,
            signalType: 'ice',
            candidate: evt.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (evt) => {
        const incomingStream = evt.streams?.[0] || new MediaStream([evt.track]);
        const currentRemote = remoteStreamsRef.current.get(peerId);
        if (currentRemote && currentRemote.id === incomingStream.id) {
          if (!currentRemote.getTracks().some((t) => t.id === evt.track.id)) {
            currentRemote.addTrack(evt.track);
          }
        } else {
          remoteStreamsRef.current.set(peerId, incomingStream);
        }
        setRemoteStreamsVersion((v) => v + 1);
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
          closePeer(peerId);
        }
      };

      peersRef.current.set(peerId, pc);
      return pc;
    },
    [attachLocalTracksToPeer, closePeer, currentUserId, streamId]
  );

  const createAndSendOffer = useCallback(
    async (peerId: string) => {
      if (!streamId || !currentUserId) return;
      const pc = ensurePeerConnection(peerId);
      if (!pc || makingOfferRef.current.has(peerId)) return;
      try {
        makingOfferRef.current.add(peerId);
        if (pc.signalingState !== 'stable') return;
        const offer = await pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
        });
        await pc.setLocalDescription(offer);
        jivlawSocket.sendRtcSignal({
          streamId,
          toUserId: peerId,
          signalType: 'offer',
          sdp: pc.localDescription?.toJSON() || offer,
          role: isHost ? 'host' : isGuest ? 'guest' : 'viewer',
        });
        void applySenderBandwidthBudget(pc, mediaProfileRef.current);
      } catch {
        // Ignore transient offer failure
      } finally {
        makingOfferRef.current.delete(peerId);
      }
    },
    [currentUserId, ensurePeerConnection, isGuest, isHost, streamId]
  );

  // Acquire built-in 1.0x uncropped camera + mic when current user becomes an on-stage guest
  const openGuestMedia = useCallback(
    async (targetFacing: 'user' | 'environment' = guestFacingMode) => {
      if (!isGuest || !navigator.mediaDevices?.getUserMedia) return null;
      setGuestMediaError(null);
      try {
        stopLocalGuestMedia();
        const result = await openClearCameraStream(targetFacing, {
          includeAudio: true,
          requireAudio: false,
        });
        const stream = result.stream;
        stream.getAudioTracks().forEach((t) => {
          t.enabled = !guestMicMuted;
        });
        stream.getVideoTracks().forEach((t) => {
          t.enabled = !guestCamOff;
        });
        localGuestStreamRef.current = stream;
        setLocalGuestStream(stream);
        return stream;
      } catch {
        // Graceful audio-only fallback so guest can still speak in real time
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
              channelCount: 1,
            },
          });
          stopLocalGuestMedia();
          audioOnly.getAudioTracks().forEach((t) => {
            t.enabled = !guestMicMuted;
          });
          localGuestStreamRef.current = audioOnly;
          setLocalGuestStream(audioOnly);
          setGuestCamOff(true);
          return audioOnly;
        } catch (err) {
          setGuestMediaError((err as Error)?.message || 'Kamera/Mikrofon tidak tersedia');
          return null;
        }
      }
    },
    [guestCamOff, guestFacingMode, guestMicMuted, isGuest, stopLocalGuestMedia]
  );

  useEffect(() => {
    if (!isGuest || !streamId) {
      stopLocalGuestMedia();
      setGuestMicMuted(false);
      setGuestCamOff(false);
      setGuestFacingMode('user');
      setGuestMediaError(null);
      prevHostForcedMicRef.current = false;
      prevHostForcedCamRef.current = false;
      return;
    }
    let cancelled = false;
    void openGuestMedia('user').then((opened) => {
      if (cancelled && opened) {
        opened.getTracks().forEach((t) => t.stop());
      }
    });
    return () => {
      cancelled = true;
    };
    // Open built-in front phone camera & mic once upon entering guest role for a stream
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest, streamId]);

  // Real-time synchronization when Host mutes/unmutes mic or disables/enables camera
  useEffect(() => {
    if (!currentGuest) {
      prevHostForcedMicRef.current = false;
      prevHostForcedCamRef.current = false;
      return;
    }
    const nextMicMuted = Boolean(currentGuest.micMuted || currentGuest.hostForcedMicMuted);
    const nextCamOff = Boolean(currentGuest.camOff || currentGuest.hostForcedCamOff);

    setGuestMicMuted(nextMicMuted);
    setGuestCamOff(nextCamOff);

    localGuestStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !nextMicMuted;
    });
    localGuestStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !nextCamOff;
    });

    const forcedMicNow = Boolean(currentGuest.hostForcedMicMuted);
    const forcedCamNow = Boolean(currentGuest.hostForcedCamOff);
    if (forcedMicNow && !prevHostForcedMicRef.current) {
      onMediaNoticeRef.current?.('Mikrofon Anda dibisukan oleh Host.');
    } else if (!forcedMicNow && prevHostForcedMicRef.current) {
      onMediaNoticeRef.current?.('Host mengizinkan mikrofon Anda dinyalakan kembali.');
    }
    if (forcedCamNow && !prevHostForcedCamRef.current) {
      onMediaNoticeRef.current?.('Kamera Anda dimatikan oleh Host.');
    } else if (!forcedCamNow && prevHostForcedCamRef.current) {
      onMediaNoticeRef.current?.('Host mengizinkan kamera Anda dinyalakan kembali.');
    }
    prevHostForcedMicRef.current = forcedMicNow;
    prevHostForcedCamRef.current = forcedCamNow;
  }, [
    currentGuest,
    currentGuest?.camOff,
    currentGuest?.hostForcedCamOff,
    currentGuest?.hostForcedMicMuted,
    currentGuest?.micMuted,
  ]);

  // Adapt active RTCPeerConnection sender bitrates/downscale ONLY via sender parameters
  // (never mutate the local camera track dimensions via applyConstraints, which causes Camera2 crop-zoom)
  useEffect(() => {
    if (!activeLocalMediaStream || !isStageParticipant) return;
    for (const pc of peersRef.current.values()) {
      void applySenderBandwidthBudget(pc, mediaProfile);
    }
  }, [activeLocalMediaStream, isStageParticipant, mediaProfile]);

  // Attach newly acquired local stream tracks to existing peer connections and renegotiate
  useEffect(() => {
    if (!streamId || !currentUserId || !isStageParticipant || !activeLocalMediaStream) return;
    for (const [peerId, pc] of peersRef.current.entries()) {
      const prevCount = pc.getSenders().filter((s) => Boolean(s.track)).length;
      attachLocalTracksToPeer(pc);
      const nextCount = pc.getSenders().filter((s) => Boolean(s.track)).length;
      if (nextCount > prevCount) {
        void createAndSendOffer(peerId);
      }
    }
  }, [activeLocalMediaStream, attachLocalTracksToPeer, createAndSendOffer, currentUserId, isStageParticipant, streamId]);

  // Stage & Viewer WebRTC peer orchestration
  useEffect(() => {
    if (!streamId || !currentUserId) {
      closeAllPeers();
      return;
    }

    const stageIds = stageIdsKey.split(',').filter(Boolean);
    const stageSet = new Set(stageIds);

    // Prune closed/departed stage peers when viewer
    if (!isStageParticipant) {
      for (const peerId of Array.from(peersRef.current.keys())) {
        if (!stageSet.has(peerId)) {
          closePeer(peerId);
        }
      }
      // Viewer requests live media feeds from Host + active Guests (when stage has >=1 participant)
      if (multiGuestActive || stageIds.length > 0) {
        for (const broadcasterId of stageIds) {
          if (broadcasterId !== currentUserId && !peersRef.current.has(broadcasterId)) {
            jivlawSocket.sendRtcSignal({
              streamId,
              toUserId: broadcasterId,
              signalType: 'ready',
              role: 'viewer',
            });
          }
        }
      }
      return;
    }

    // Stage participant (Host or Guest): connect bidirectionally with all other stage participants
    for (const peerId of stageIds) {
      if (peerId === currentUserId) continue;
      const shouldInitiate = currentUserId < peerId;
      if (shouldInitiate) {
        if (!peersRef.current.has(peerId)) {
          void createAndSendOffer(peerId);
        }
      } else {
        jivlawSocket.sendRtcSignal({
          streamId,
          toUserId: peerId,
          signalType: 'ready',
          role: isHost ? 'host' : 'guest',
        });
      }
    }

    // Clean up departed guests (while keeping connected viewers up to 24 peers)
    const activeViewerSet = new Set(viewerIds.slice(0, 24));
    for (const peerId of Array.from(peersRef.current.keys())) {
      if (!stageSet.has(peerId) && !activeViewerSet.has(peerId)) {
        closePeer(peerId);
      }
    }
  }, [
    closeAllPeers,
    closePeer,
    createAndSendOffer,
    currentUserId,
    isHost,
    isStageParticipant,
    multiGuestActive,
    stageIdsKey,
    streamId,
    viewerIds,
  ]);

  // Incoming WebRTC signaling handler called by LivePage WebSocket listener
  const handleIncomingRtcSignal = useCallback(
    async (signal: LiveRtcSignalPayload) => {
      if (!streamId || !currentUserId || signal.streamId !== streamId) return;
      const peerId = signal.fromUserId;
      if (!peerId || peerId === currentUserId) return;

      if (signal.signalType === 'ready') {
        // Broadcaster receives ready from viewer (or from higher-ID stage peer) -> send offer
        if (isStageParticipant) {
          // Guard viewer fanout cap for 2GB/4GB RAM protection
          if (signal.role === 'viewer' && peersRef.current.size >= 24 && !peersRef.current.has(peerId)) {
            return;
          }
          await createAndSendOffer(peerId);
        }
        return;
      }

      if (signal.signalType === 'offer' && signal.sdp) {
        const pc = ensurePeerConnection(peerId);
        if (!pc) return;
        try {
          if (pc.signalingState !== 'stable') {
            await pc.setLocalDescription({ type: 'rollback' }).catch(() => undefined);
          }
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          const queued = pendingIceRef.current.get(peerId) || [];
          pendingIceRef.current.delete(peerId);
          for (const ice of queued) {
            await pc.addIceCandidate(new RTCIceCandidate(ice)).catch(() => undefined);
          }
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          jivlawSocket.sendRtcSignal({
            streamId,
            toUserId: peerId,
            signalType: 'answer',
            sdp: pc.localDescription?.toJSON() || answer,
            role: isHost ? 'host' : isGuest ? 'guest' : 'viewer',
          });
          void applySenderBandwidthBudget(pc, mediaProfileRef.current);
        } catch {
          // Ignore malformed offer
        }
        return;
      }

      if (signal.signalType === 'answer' && signal.sdp) {
        const pc = peersRef.current.get(peerId);
        if (!pc) return;
        try {
          if (pc.signalingState === 'have-local-offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
            const queued = pendingIceRef.current.get(peerId) || [];
            pendingIceRef.current.delete(peerId);
            for (const ice of queued) {
              await pc.addIceCandidate(new RTCIceCandidate(ice)).catch(() => undefined);
            }
          }
        } catch {
          // Ignore stale answer
        }
        return;
      }

      if (signal.signalType === 'ice' && signal.candidate) {
        const pc = peersRef.current.get(peerId);
        if (pc && pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => undefined);
        } else {
          const list = pendingIceRef.current.get(peerId) || [];
          if (list.length < 32) {
            list.push(signal.candidate);
            pendingIceRef.current.set(peerId, list);
          }
        }
      }
    },
    [createAndSendOffer, currentUserId, ensurePeerConnection, isGuest, isHost, isStageParticipant, streamId]
  );

  // Guest media controls (sync to server + tracks, enforce built-in HP camera & host moderation)
  const toggleGuestMic = useCallback(async () => {
    if (currentGuest?.hostForcedMicMuted) {
      onMediaNoticeRef.current?.('Mikrofon Anda sedang dibisukan oleh Host.');
      return;
    }
    const prevMuted = guestMicMuted;
    const nextMuted = !prevMuted;
    setGuestMicMuted(nextMuted);
    localGuestStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    if (streamId) {
      try {
        await apiFetch(`/api/live/${streamId}/guest`, {
          method: 'POST',
          body: JSON.stringify({ action: 'media_state', micMuted: nextMuted }),
        });
      } catch (err) {
        setGuestMicMuted(prevMuted);
        localGuestStreamRef.current?.getAudioTracks().forEach((t) => {
          t.enabled = !prevMuted;
        });
        onMediaNoticeRef.current?.((err as Error)?.message || 'Gagal mengubah status mikrofon.');
      }
    }
  }, [currentGuest?.hostForcedMicMuted, guestMicMuted, streamId]);

  const toggleGuestCam = useCallback(async () => {
    if (currentGuest?.hostForcedCamOff) {
      onMediaNoticeRef.current?.('Kamera Anda sedang dimatikan oleh Host.');
      return;
    }
    const prevCamOff = guestCamOff;
    const nextCamOff = !prevCamOff;
    setGuestCamOff(nextCamOff);
    localGuestStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !nextCamOff;
    });
    if (streamId) {
      try {
        await apiFetch(`/api/live/${streamId}/guest`, {
          method: 'POST',
          body: JSON.stringify({ action: 'media_state', camOff: nextCamOff }),
        });
      } catch (err) {
        setGuestCamOff(prevCamOff);
        localGuestStreamRef.current?.getVideoTracks().forEach((t) => {
          t.enabled = !prevCamOff;
        });
        onMediaNoticeRef.current?.((err as Error)?.message || 'Gagal mengubah status kamera.');
      }
    }
  }, [currentGuest?.hostForcedCamOff, guestCamOff, streamId]);

  const flipGuestCamera = useCallback(async () => {
    if (currentGuest?.hostForcedCamOff) {
      onMediaNoticeRef.current?.('Kamera Anda sedang dimatikan oleh Host.');
      return;
    }
    const nextFacing = guestFacingMode === 'user' ? 'environment' : 'user';
    setGuestFacingMode(nextFacing);
    const opened = await openGuestMedia(nextFacing);
    if (opened) {
      const videoTrack = opened.getVideoTracks()[0] || null;
      const audioTrack = opened.getAudioTracks()[0] || null;
      for (const pc of peersRef.current.values()) {
        for (const sender of pc.getSenders()) {
          if (sender.track?.kind === 'video' && videoTrack) {
            await sender.replaceTrack(videoTrack).catch(() => undefined);
          } else if (sender.track?.kind === 'audio' && audioTrack) {
            await sender.replaceTrack(audioTrack).catch(() => undefined);
          }
        }
      }
    }
  }, [currentGuest?.hostForcedCamOff, guestFacingMode, openGuestMedia]);

  // Final cleanup on unmount
  useEffect(() => {
    return () => {
      closeAllPeers();
      stopLocalGuestMedia();
    };
  }, [closeAllPeers, stopLocalGuestMedia]);

  const getRemoteStream = useCallback(
    (userId: string): MediaStream | null => {
      void remoteStreamsVersion;
      return remoteStreamsRef.current.get(userId) || null;
    },
    [remoteStreamsVersion]
  );

  return {
    isGuest,
    localGuestStream,
    guestMicMuted,
    guestCamOff,
    guestFacingMode,
    guestMediaError,
    remoteStreamsVersion,
    getRemoteStream,
    handleIncomingRtcSignal,
    toggleGuestMic,
    toggleGuestCam,
    flipGuestCamera,
  };
}
