import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesEn: CommunityGuidelinesTranslation = {
  heroBadge: 'Global Community Safety Standards',
  heroOfficialUpdate: 'Official JivLaw Policy',
  heroTitle: 'JivLaw Community Guidelines',
  heroDescription:
    'These guidelines keep JivLaw a safe, inclusive, creative space that respects the law and the rights of every user. All rules are enforced fairly, transparently, and consistently for all creators and viewers.',
  menuDesc: 'Content safety rules, reporting, moderation, and community sanctions',
  searchPlaceholder: 'Search policy topics (e.g., copyright, live stream, appeals, spam)...',
  searchAria: 'Search Community Guidelines topics',
  clearSearchAria: 'Clear search',
  quickNavHeading: 'Quick Navigation ({count} Categories)',
  emptySearchTitle: 'No matching topics found',
  emptySearchHint:
    'Try another keyword such as "violence", "copyright", "report", or "sanctions".',
  showAllCategoriesBtn: 'Show All Categories',
  sectionPrefix: 'SECTION',
  allowedExamplesTitle: 'Allowed Examples',
  prohibitedExamplesTitle: 'Prohibited Violations',
  footerCommitment:
    'By using JivLaw services, all users agree to uphold community ethics, respect fellow creators, and comply with applicable laws.',
  backToTopBtn: 'Back to Top',
  defaultBackLabel: 'Back',
  backToProfileBtn: 'Back to Profile',
  backToSettingsBtn: 'Back to Settings',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Allowed and Prohibited Content',
      subtitle: 'Core standards for creativity, public safety, and JivLaw community integrity.',
      summary:
        'JivLaw encourages authentic, informative, entertaining, and respectful creative expression. Published content must never endanger the physical safety, psychological well-being, or legal security of others.',
      details: [
        'Educational content, art, music, comedy, culinary videos, daily vlogs, sports, and product reviews are welcomed as long as they comply with applicable laws.',
        'Content promoting self-harm, life-threatening medical or emergency misinformation, or illegal goods will be removed.',
      ],
      allowedExamples: [
        'Creative tutorials, digital literacy education, dance performances, or local community event coverage.',
        'Entertainment and safe challenges that do not cause injury or damage to public property.',
      ],
      prohibitedExamples: [
        'Dangerous challenges (choking games, reckless driving, or playing with fire in hazardous areas).',
        'Fake medical cure claims that discourage emergency care or spreading disaster hoaxes.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Harassment, Bullying, Threats, and Violence',
      subtitle: 'Protecting human dignity and personal safety.',
      summary:
        'JivLaw strictly prohibits all forms of bullying, targeted harassment, intimidation, doxxing, extortion, and the glorification of violence or self-harm.',
      details: [
        'Do not repeatedly attack individuals or fellow creators via videos, insulting Duets/Stitches, comments, or direct messages.',
        'Sharing sensitive personal information without consent (home addresses, ID numbers, banking details, or private phone numbers) is a severe violation.',
        'Content depicting extreme violence, animal cruelty, or suicide encouragement is strictly prohibited.',
      ],
      allowedExamples: [
        'Constructive criticism of public works, policies, or social issues without personal attacks or threats.',
        'Mental health awareness campaigns and recovery support for bullying survivors.',
      ],
      prohibitedExamples: [
        'Threatening someone’s physical safety in comments or inciting followers to harass a victim’s account (brigading).',
        'Leaking another user’s home address or private phone number without permission (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Pornography and Prohibited Sexual Content',
      subtitle: 'Keeping JivLaw safe and appropriate for general audiences.',
      summary:
        'Explicit pornography, sexual acts, sexual fetish content, prostitution services, and non-consensual intimate media (including AI/deepfake fabrications) are strictly forbidden on JivLaw.',
      details: [
        'Explicit nudity and depictions of sexual acts are banned across videos, profile photos, video covers, and live streams.',
        'This prohibition includes solicitations or links to paid sexual services and third-party explicit content.',
        'Distributing intimate images or videos without consent leads to immediate permanent account removal.',
      ],
      allowedExamples: [
        'Scientific and non-explicit reproductive health education materials.',
        'Classical fine art documentation, water sports, or appropriate fashion content in a public context.',
      ],
      prohibitedExamples: [
        'Explicit nudity videos or images, sexual scenes, or explicit erotic audio/text.',
        'Promoting adult escort services in profile bios, captions, or direct messages (Inbox).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Child Protection and User Safety',
      subtitle: 'Zero-tolerance policy to protect minors.',
      summary:
        'JivLaw enforces a strict zero-tolerance policy against any form of child exploitation, child sexual abuse material (CSAE/CSAM), grooming, or content that endangers minors.',
      details: [
        'Any material involving the sexualization of minors—including images, animations, text, or links—is immediately removed and reported to legal authorities.',
        'Contacting minors to solicit, coerce, extort, or request private media is strictly prohibited.',
        'Children and teens must not be featured in content showing physical danger, illegal substance use, or commercial exploitation.',
      ],
      allowedExamples: [
        'Family-friendly content, learning activities, and safe youth art or music talents with parental supervision.',
        'Digital safety education for parents and teenagers to prevent cybercrime.',
      ],
      prohibitedExamples: [
        'Any child exploitation material, sexualized remarks toward minors, or grooming attempts in Inbox.',
        'Recording minors performing high-risk stunts for views or gifts.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Hate Speech and Discrimination',
      subtitle: 'Respecting diversity of ethnicity, religion, race, gender, and background.',
      summary:
        'We do not tolerate hate speech that demeans human dignity, promotes harmful stereotypes, or incites violence against individuals or groups based on protected attributes.',
      details: [
        'Protected attributes include ethnicity, race, religion, beliefs, nationality, gender, physical or mental disability, age, and medical conditions.',
        'Slurs, dehumanization, denial of humanitarian atrocities, and symbols of hate or extremist groups are prohibited.',
      ],
      allowedExamples: [
        'Balanced historical discussions, cross-cultural dialogue, or peaceful human rights education.',
        'Artistic works or journalism documenting efforts against discrimination without promoting hate.',
      ],
      prohibitedExamples: [
        'Referring to ethnic or religious groups with derogatory slurs or equating them with societal threats.',
        'Inciting exclusion, expulsion, or violence against people with disabilities or minority communities.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Fraud, Spam, and Illegal Activities',
      subtitle: 'Protecting users from financial crime, phishing, and platform manipulation.',
      summary:
        'JivLaw prohibits financial scams, phishing links, illegal gambling, trade of prohibited goods, automated spam, and artificial engagement manipulation.',
      details: [
        'Jivlo Market transactions, Coin wallet activity, and creator gifts must be conducted through official features honestly.',
        'Using bots, automated scripts, or multiple accounts to manipulate views, likes, comments, or followers is prohibited.',
        'Promoting illegal online gambling, narcotics, illegal weapons, or hacking services is strictly forbidden.',
      ],
      allowedExamples: [
        'Promoting small businesses, digital creations, or legal services on Jivlo Market with honest pricing and descriptions.',
        'Sharing your own official portfolio or store link reasonably without mass spamming.',
      ],
      prohibitedExamples: [
        'Sending fake links claiming "Free JivLaw Coins" to steal user login credentials.',
        'Promoting gambling sites, instant-doubling investment scams, or flooding comments repeatedly.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Copyright Infringement and Impersonation',
      subtitle: 'Respecting original creator works and account authenticity.',
      summary:
        'Respect the intellectual property rights of other creators and never impersonate another person, public figure, brand, or official JivLaw staff member.',
      details: [
        'Only upload videos, audio, and images you created yourself or hold permission to use (including JivLaw’s official sound catalog and Duet/Stitch features).',
        'Accounts may not use misleading names, photos, or bios claiming to be official profiles of other parties or JivLaw representatives.',
        'Parody or fan accounts must clearly state their status in the bio so users are not misled.',
      ],
      allowedExamples: [
        'Using Duet, Stitch, or official JivLaw audio while crediting the original creator.',
        'Fan community accounts clearly labeled as a "Fan Account" in the profile bio.',
      ],
      prohibitedExamples: [
        'Downloading another creator’s video and re-uploading it as your own work after removing attribution.',
        'Using names like "Official JivLaw Admin" to ask users for WhatsApp OTP codes or passwords.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Live Streaming and User Interaction Rules',
      subtitle: 'Safety standards for real-time interaction via Live, Comments, and Inbox.',
      summary:
        'Live streams, comment sections, and Inbox messages must remain welcoming, safe spaces free from exploitation or harassment.',
      details: [
        'Live hosts are responsible for moderating their broadcasts, including muting or removing viewers who harass others or spam.',
        'Live streaming while driving or performing activities that endanger yourself or others is prohibited.',
        'Promising fake rewards or pressuring viewers to send Coins/Gifts through emotional coercion or deception is forbidden.',
      ],
      allowedExamples: [
        'Creator Q&A sessions, acoustic music performances, community talks, or live cooking demonstrations.',
        'Hosts using viewer moderation tools to keep Live chat comfortable.',
      ],
      prohibitedExamples: [
        'Hosting a deceptive Live stream such as "Send gifts to enter a fake grand prize draw."',
        'Sending repeated spam or harassment to the Inbox of users who decline to interact.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'How to Report Videos, Comments, and Accounts',
      subtitle: 'Quick steps to help keep the JivLaw community safe and trustworthy.',
      summary:
        'Any user can confidentially report violating content or behavior directly inside the app. The reporter’s identity is never disclosed to the reported party.',
      details: [
        'Reporting a Video: On the Feed or video player, tap the Share / More Options button, choose the Report (Flag) icon, select the violation type, and submit.',
        'Reporting a Comment: Open the comment drawer on the video, choose Report on the violating comment to place it in the moderation review queue.',
        'Reporting or Blocking an Account: Open the user’s Profile page, then tap the Report (Flag) icon to report the account or Block to immediately stop all interaction.',
      ],
      allowedExamples: [
        'Reporting scam phishing videos or hate-speech comments by selecting the matching violation category.',
        'Using Block in Profile or Settings to immediately stop messages or access from disruptive accounts.',
      ],
      prohibitedExamples: [
        'Coordinating mass false reports to take down competing creator accounts when no violation occurred.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Moderation System, Report Review, and Appeals',
      subtitle: 'Transparent enforcement backed by layered security and human review.',
      summary:
        'JivLaw uses a three-layer security architecture combining automated detection for early prevention, human moderators for context evaluation, and policy oversight audits.',
      details: [
        'Automated systems flag potential spam, phishing, or risky content for fast inspection, while permanent account sanctions always require policy verification and human review recorded in an audit log.',
        'Every user report is reviewed objectively based on evidence, educational/journalistic context, and account history.',
        'Right to Appeal: If your content is removed or your account is restricted and you believe a mistake occurred, you may request a review (appeal) via the Help Center by explaining your context.',
      ],
      allowedExamples: [
        'Submitting a polite appeal explaining that a video presents safety education or factual news reporting.',
      ],
      prohibitedExamples: [
        'Repeatedly creating new accounts to evade an ongoing review or sanction (ban evasion).',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Warnings, Feature Restrictions, Suspensions, and Account Removal',
      subtitle: 'Fair, measured, proportional, and consistent enforcement.',
      summary:
        'Every violation is handled fairly and consistently according to severity and account violation history, ranging from education to permanent removal.',
      details: [
        'Level 1 — Official Warning & Content Removal: Issued for a first minor violation; offending content is hidden or removed with a notification explaining why.',
        'Level 2 — Temporary Feature Restriction: Temporary limits on uploading videos, Live streaming, commenting, or chatting (e.g., 24 hours to 7 days).',
        'Level 3 — Temporary Account Suspension: The account is temporarily deactivated when violations continue after warnings.',
        'Level 4 — Permanent Account Removal: Applied immediately for severe violations (CSAE, real violence threats, organized fraud) or repeated serious offenses.',
      ],
      allowedExamples: [
        'A user who receives an initial warning adjusts future uploads and continues creating normally.',
      ],
      prohibitedExamples: [
        'Ignoring multiple official warnings and repeating similar spam, hate speech, or scam uploads.',
      ],
    },
  ],
};
