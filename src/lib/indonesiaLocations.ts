import type { GeoCoords } from './marketMap';

export interface IndonesiaCityEntry {
  name: string;
  coords?: GeoCoords;
}

export interface IndonesiaProvinceEntry {
  name: string;
  aliases?: string[];
  cities: IndonesiaCityEntry[];
}

export const INDONESIA_PROVINCES: IndonesiaProvinceEntry[] = [
  {
    name: 'DKI Jakarta',
    aliases: ['Jakarta', 'Special Capital Region of Jakarta', 'Jakarta Raya'],
    cities: [
      { name: 'Jakarta Timur', coords: { lat: -6.225, lng: 106.9004 } },
      { name: 'Jakarta Selatan', coords: { lat: -6.2615, lng: 106.8106 } },
      { name: 'Jakarta Barat', coords: { lat: -6.1674, lng: 106.7637 } },
      { name: 'Jakarta Pusat', coords: { lat: -6.1865, lng: 106.8341 } },
      { name: 'Jakarta Utara', coords: { lat: -6.1384, lng: 106.8639 } },
      { name: 'Kepulauan Seribu', coords: { lat: -5.7985, lng: 106.502 } },
    ],
  },
  {
    name: 'Jawa Barat',
    aliases: ['West Java'],
    cities: [
      { name: 'Bekasi Kota', coords: { lat: -6.2383, lng: 106.9756 } },
      { name: 'Bekasi Kabupaten', coords: { lat: -6.2655, lng: 107.147 } },
      { name: 'Bandung Kota', coords: { lat: -6.9175, lng: 107.6191 } },
      { name: 'Bandung Kabupaten', coords: { lat: -7.0253, lng: 107.5198 } },
      { name: 'Bandung Barat', coords: { lat: -6.8652, lng: 107.4919 } },
      { name: 'Bogor Kota', coords: { lat: -6.5971, lng: 106.806 } },
      { name: 'Bogor Kabupaten', coords: { lat: -6.4797, lng: 106.8249 } },
      { name: 'Depok', coords: { lat: -6.4025, lng: 106.7942 } },
      { name: 'Cimahi', coords: { lat: -6.8722, lng: 107.5425 } },
      { name: 'Karawang', coords: { lat: -6.3227, lng: 107.3376 } },
      { name: 'Cirebon Kota', coords: { lat: -6.732, lng: 108.5523 } },
      { name: 'Cirebon Kabupaten', coords: { lat: -6.7642, lng: 108.4789 } },
      { name: 'Sukabumi Kota', coords: { lat: -6.9277, lng: 106.93 } },
      { name: 'Tasikmalaya Kota', coords: { lat: -7.3274, lng: 108.2207 } },
      { name: 'Garut', coords: { lat: -7.2279, lng: 107.9087 } },
      { name: 'Subang', coords: { lat: -6.5716, lng: 107.7587 } },
      { name: 'Purwakarta', coords: { lat: -6.5569, lng: 107.4433 } },
      { name: 'Sumedang', coords: { lat: -6.838, lng: 107.9267 } },
      { name: 'Cianjur', coords: { lat: -6.8168, lng: 107.1425 } },
      { name: 'Indramayu', coords: { lat: -6.3276, lng: 108.3249 } },
    ],
  },
  {
    name: 'Banten',
    cities: [
      { name: 'Tangerang Kota', coords: { lat: -6.1702, lng: 106.6403 } },
      { name: 'Tangerang Selatan', coords: { lat: -6.2886, lng: 106.7179 } },
      { name: 'Tangerang Kabupaten', coords: { lat: -6.2692, lng: 106.4848 } },
      { name: 'Serang Kota', coords: { lat: -6.1204, lng: 106.1503 } },
      { name: 'Cilegon', coords: { lat: -6.0025, lng: 106.0111 } },
      { name: 'Lebak', coords: { lat: -6.5644, lng: 106.2522 } },
      { name: 'Pandeglang', coords: { lat: -6.3089, lng: 106.1069 } },
    ],
  },
  {
    name: 'Jawa Tengah',
    aliases: ['Central Java'],
    cities: [
      { name: 'Semarang Kota', coords: { lat: -6.9667, lng: 110.4167 } },
      { name: 'Semarang Kabupaten', coords: { lat: -7.1369, lng: 110.405 } },
      { name: 'Surakarta (Solo)', coords: { lat: -7.5755, lng: 110.8243 } },
      { name: 'Magelang Kota', coords: { lat: -7.4797, lng: 110.2177 } },
      { name: 'Pekalongan Kota', coords: { lat: -6.8898, lng: 109.6746 } },
      { name: 'Tegal Kota', coords: { lat: -6.8797, lng: 109.1256 } },
      { name: 'Salatiga', coords: { lat: -7.3305, lng: 110.5084 } },
      { name: 'Banyumas (Purwokerto)', coords: { lat: -7.4314, lng: 109.2478 } },
      { name: 'Cilacap', coords: { lat: -7.7279, lng: 109.009 } },
      { name: 'Kudus', coords: { lat: -6.8048, lng: 110.8405 } },
      { name: 'Jepara', coords: { lat: -6.5889, lng: 110.6684 } },
      { name: 'Klaten', coords: { lat: -7.7058, lng: 110.6015 } },
    ],
  },
  {
    name: 'DI Yogyakarta',
    aliases: ['Yogyakarta', 'Special Region of Yogyakarta'],
    cities: [
      { name: 'Yogyakarta Kota', coords: { lat: -7.7956, lng: 110.3695 } },
      { name: 'Sleman', coords: { lat: -7.7161, lng: 110.3556 } },
      { name: 'Bantul', coords: { lat: -7.8878, lng: 110.3289 } },
      { name: 'Kulon Progo', coords: { lat: -7.8266, lng: 110.1636 } },
      { name: 'Gunungkidul', coords: { lat: -7.9647, lng: 110.6022 } },
    ],
  },
  {
    name: 'Jawa Timur',
    aliases: ['East Java'],
    cities: [
      { name: 'Surabaya', coords: { lat: -7.2575, lng: 112.7521 } },
      { name: 'Malang Kota', coords: { lat: -7.9666, lng: 112.6326 } },
      { name: 'Malang Kabupaten', coords: { lat: -8.1319, lng: 112.5736 } },
      { name: 'Sidoarjo', coords: { lat: -7.4478, lng: 112.7183 } },
      { name: 'Gresik', coords: { lat: -7.1566, lng: 112.6555 } },
      { name: 'Kediri Kota', coords: { lat: -7.848, lng: 112.0178 } },
      { name: 'Batu', coords: { lat: -7.8671, lng: 112.5239 } },
      { name: 'Mojokerto Kota', coords: { lat: -7.4705, lng: 112.4401 } },
      { name: 'Pasuruan Kota', coords: { lat: -7.6453, lng: 112.9075 } },
      { name: 'Madiun Kota', coords: { lat: -7.6298, lng: 111.5239 } },
      { name: 'Jember', coords: { lat: -8.1845, lng: 113.6681 } },
      { name: 'Banyuwangi', coords: { lat: -8.2192, lng: 114.3691 } },
    ],
  },
  {
    name: 'Bali',
    cities: [
      { name: 'Denpasar', coords: { lat: -8.6705, lng: 115.2126 } },
      { name: 'Badung', coords: { lat: -8.5819, lng: 115.1771 } },
      { name: 'Gianyar', coords: { lat: -8.5441, lng: 115.3255 } },
      { name: 'Tabanan', coords: { lat: -8.5413, lng: 115.1252 } },
      { name: 'Buleleng', coords: { lat: -8.112, lng: 115.0882 } },
    ],
  },
  {
    name: 'Sumatera Utara',
    aliases: ['North Sumatra'],
    cities: [
      { name: 'Medan', coords: { lat: 3.5952, lng: 98.6722 } },
      { name: 'Deli Serdang', coords: { lat: 3.5539, lng: 98.8594 } },
      { name: 'Binjai', coords: { lat: 3.6001, lng: 98.4854 } },
      { name: 'Pematangsiantar', coords: { lat: 2.9595, lng: 99.0687 } },
    ],
  },
  {
    name: 'Sumatera Barat',
    aliases: ['West Sumatra'],
    cities: [
      { name: 'Padang', coords: { lat: -0.9471, lng: 100.4172 } },
      { name: 'Bukittinggi', coords: { lat: -0.3055, lng: 100.3692 } },
      { name: 'Payakumbuh', coords: { lat: -0.2286, lng: 100.6317 } },
    ],
  },
  {
    name: 'Riau',
    cities: [
      { name: 'Pekanbaru', coords: { lat: 0.5071, lng: 101.4478 } },
      { name: 'Dumai', coords: { lat: 1.667, lng: 101.443 } },
      { name: 'Kampar', coords: { lat: 0.334, lng: 101.025 } },
    ],
  },
  {
    name: 'Kepulauan Riau',
    aliases: ['Riau Islands'],
    cities: [
      { name: 'Batam', coords: { lat: 1.0456, lng: 104.0305 } },
      { name: 'Tanjungpinang', coords: { lat: 0.9188, lng: 104.455 } },
    ],
  },
  {
    name: 'Sumatera Selatan',
    aliases: ['South Sumatra'],
    cities: [
      { name: 'Palembang', coords: { lat: -2.9761, lng: 104.7754 } },
      { name: 'Lubuklinggau', coords: { lat: -3.2967, lng: 102.8617 } },
      { name: 'Prabumulih', coords: { lat: -3.4328, lng: 104.2356 } },
    ],
  },
  {
    name: 'Lampung',
    cities: [
      { name: 'Bandar Lampung', coords: { lat: -5.4292, lng: 105.261 } },
      { name: 'Metro', coords: { lat: -5.1131, lng: 105.3067 } },
      { name: 'Lampung Selatan', coords: { lat: -5.717, lng: 105.591 } },
    ],
  },
  {
    name: 'Kalimantan Timur',
    aliases: ['East Kalimantan'],
    cities: [
      { name: 'Balikpapan', coords: { lat: -1.2379, lng: 116.8529 } },
      { name: 'Samarinda', coords: { lat: -0.5022, lng: 117.1536 } },
      { name: 'Bontang', coords: { lat: 0.1324, lng: 117.5015 } },
    ],
  },
  {
    name: 'Kalimantan Selatan',
    aliases: ['South Kalimantan'],
    cities: [
      { name: 'Banjarmasin', coords: { lat: -3.3194, lng: 114.5908 } },
      { name: 'Banjarbaru', coords: { lat: -3.4437, lng: 114.8328 } },
    ],
  },
  {
    name: 'Kalimantan Barat',
    aliases: ['West Kalimantan'],
    cities: [
      { name: 'Pontianak', coords: { lat: -0.0263, lng: 109.3425 } },
      { name: 'Singkawang', coords: { lat: 0.9092, lng: 108.9844 } },
    ],
  },
  {
    name: 'Sulawesi Selatan',
    aliases: ['South Sulawesi'],
    cities: [
      { name: 'Makassar', coords: { lat: -5.1477, lng: 119.4327 } },
      { name: 'Gowa', coords: { lat: -5.2073, lng: 119.457 } },
      { name: 'Parepare', coords: { lat: -4.0135, lng: 119.6255 } },
    ],
  },
  {
    name: 'Sulawesi Utara',
    aliases: ['North Sulawesi'],
    cities: [
      { name: 'Manado', coords: { lat: 1.4748, lng: 124.8421 } },
      { name: 'Bitung', coords: { lat: 1.4404, lng: 125.1217 } },
      { name: 'Tomohon', coords: { lat: 1.3239, lng: 124.839 } },
    ],
  },
  {
    name: 'Nusa Tenggara Barat',
    aliases: ['West Nusa Tenggara'],
    cities: [
      { name: 'Mataram', coords: { lat: -8.5833, lng: 116.1167 } },
      { name: 'Lombok Barat', coords: { lat: -8.6989, lng: 116.1183 } },
      { name: 'Bima', coords: { lat: -8.46, lng: 118.7267 } },
    ],
  },
  {
    name: 'Aceh',
    cities: [
      { name: 'Banda Aceh', coords: { lat: 5.5483, lng: 95.3238 } },
      { name: 'Lhokseumawe', coords: { lat: 5.1801, lng: 97.1507 } },
    ],
  },
  {
    name: 'Papua',
    cities: [
      { name: 'Jayapura', coords: { lat: -2.5916, lng: 140.669 } },
      { name: 'Sentani', coords: { lat: -2.5734, lng: 140.517 } },
    ],
  },
];
