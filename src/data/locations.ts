export interface Country {
  name: string;
  code: string;
  flag: string;
  dialCode: string;
  cities: string[];
}

export const COUNTRIES_DATA: Country[] = [
  {
    name: 'United States',
    code: 'US',
    flag: '🇺🇸',
    dialCode: '+1',
    cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Miami', 'Boston', 'Seattle', 'Denver', 'Atlanta']
  },
  {
    name: 'United Kingdom',
    code: 'GB',
    flag: '🇬🇧',
    dialCode: '+44',
    cities: ['London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow', 'Liverpool', 'Edinburgh', 'Bristol', 'York', 'Cambridge', 'Oxford', 'Bath', 'Windsor', 'Canterbury', 'Exeter']
  },
  {
    name: 'Nigeria',
    code: 'NG',
    flag: '🇳🇬',
    dialCode: '+234',
    cities: ['Lagos', 'Abuja', 'Ibadan', 'Kaduna', 'Port Harcourt', 'Benin City', 'Kano', 'Ilorin', 'Abeokuta', 'Enugu', 'Owerri', 'Calabar', 'Akure', 'Osogbo', 'Gusau']
  },
  {
    name: 'Estonia',
    code: 'EE',
    flag: '🇪🇪',
    dialCode: '+372',
    cities: ['Tallinn', 'Tartu', 'Narva', 'Kohtla-Järve', 'Pärnu', 'Rakvere', 'Sillamäe', 'Võru', 'Kärdla', 'Kiviõli', 'Jõhvi', 'Haapsalu', 'Kuressaare', 'Valga', 'Tapa']
  },
  {
    name: 'Germany',
    code: 'DE',
    flag: '🇩🇪',
    dialCode: '+49',
    cities: ['Berlin', 'Munich', 'Cologne', 'Frankfurt', 'Hamburg', 'Düsseldorf', 'Dortmund', 'Essen', 'Leipzig', 'Dresden', 'Hanover', 'Nuremberg', 'Duisburg', 'Bochum', 'Wuppertal']
  },
  {
    name: 'France',
    code: 'FR',
    flag: '🇫🇷',
    dialCode: '+33',
    cities: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Montpellier', 'Bordeaux', 'Lille', 'Rennes', 'Reims', 'Le Havre', 'Saint-Étienne', 'Toulon']
  },
  {
    name: 'Canada',
    code: 'CA',
    flag: '🇨🇦',
    dialCode: '+1',
    cities: ['Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton', 'Ottawa', 'Winnipeg', 'Quebec City', 'Hamilton', 'Kitchener', 'London', 'Halifax', 'Victoria', 'Windsor', 'Saskatoon']
  },
  {
    name: 'Australia',
    code: 'AU',
    flag: '🇦🇺',
    dialCode: '+61',
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Gold Coast', 'Canberra', 'Newcastle', 'Wollongong', 'Logan City', 'Hobart', 'Geelong', 'Townsville', 'Cairns', 'Darwin']
  },
  {
    name: 'India',
    code: 'IN',
    flag: '🇮🇳',
    dialCode: '+91',
    cities: ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Indore', 'Visakhapatnam', 'Surat', 'Nagpur']
  },
  {
    name: 'South Africa',
    code: 'ZA',
    flag: '🇿🇦',
    dialCode: '+27',
    cities: ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria', 'Port Elizabeth', 'Bloemfontein', 'Pietermaritzburg', 'Polokwane', 'Rustenburg', 'Soweto', 'Benoni', 'Vereeniging', 'Boksburg', 'Springs', 'Brits']
  },
  {
    name: 'Kenya',
    code: 'KE',
    flag: '🇰🇪',
    dialCode: '+254',
    cities: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Kericho', 'Kakamega', 'Thika', 'Malindi', 'Watamu', 'Lamu', 'Nyeri', 'Muranga', 'Kijabe', 'Isiolo']
  },
  {
    name: 'United Arab Emirates',
    code: 'AE',
    flag: '🇦🇪',
    dialCode: '+971',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Fujairah', 'Ras Al Khaimah', 'Umm Al Quwain', 'Al Ain', 'Khorfakkan', 'Jebel Ali', 'Deira', 'Bur Dubai', 'Satwa', 'Marina', 'Downtown Dubai']
  },
  {
    name: 'Japan',
    code: 'JP',
    flag: '🇯🇵',
    dialCode: '+81',
    cities: ['Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Sapporo', 'Fukuoka', 'Kobe', 'Kyoto', 'Kawasaki', 'Saitama', 'Hiroshima', 'Yono', 'Chiba', 'Matsudo', 'Takasaki']
  },
  {
    name: 'China',
    code: 'CN',
    flag: '🇨🇳',
    dialCode: '+86',
    cities: ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen', 'Chengdu', 'Chongqing', 'Xi\'an', 'Hangzhou', 'Nanjing', 'Wuhan', 'Shenyang', 'Tianjin', 'Qingdao', 'Suzhou', 'Harbin']
  },
  {
    name: 'Singapore',
    code: 'SG',
    flag: '🇸🇬',
    dialCode: '+65',
    cities: ['Singapore', 'Marina Bay', 'Sentosa', 'Changi', 'Jurong', 'Tampines', 'Bedok', 'Clementi', 'Bukit Merah', 'Ang Mo Kio', 'Toa Payoh', 'Serangoon', 'Bishan', 'Woodlands', 'Yishun']
  },
  {
    name: 'Brazil',
    code: 'BR',
    flag: '🇧🇷',
    dialCode: '+55',
    cities: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza', 'Belo Horizonte', 'Manaus', 'Curitiba', 'Recife', 'Porto Alegre', 'Belém', 'Goiânia', 'Guarulhos', 'Maceió', 'Duque de Caxias']
  },
  {
    name: 'Mexico',
    code: 'MX',
    flag: '🇲🇽',
    dialCode: '+52',
    cities: ['Mexico City', 'Guadalajara', 'Monterrey', 'Cancún', 'Playa del Carmen', 'Los Cabos', 'Puerto Vallarta', 'Acapulco', 'Mazatlán', 'Cabo San Lucas', 'Tulum', 'Cozumel', 'Merida', 'Oaxaca', 'San Miguel de Allende']
  },
  {
    name: 'Spain',
    code: 'ES',
    flag: '🇪🇸',
    dialCode: '+34',
    cities: ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Bilbao', 'Malaga', 'Murcia', 'Palma', 'Las Palmas', 'Alicante', 'Cordoba', 'Valladolid', 'Zaragoza', 'Gijón', 'Eibar']
  },
  {
    name: 'Italy',
    code: 'IT',
    flag: '🇮🇹',
    dialCode: '+39',
    cities: ['Rome', 'Milan', 'Naples', 'Turin', 'Palermo', 'Genoa', 'Bologna', 'Florence', 'Bari', 'Catania', 'Venice', 'Verona', 'Messina', 'Padua', 'Trieste']
  },
];

export const getCountryByCode = (code: string): Country | undefined => {
  return COUNTRIES_DATA.find(c => c.code === code);
};

export const detectCountryByCoordinates = async (lat: number, lon: number): Promise<Country | null> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );
    const data = await response.json();
    const countryCode = data?.address?.country_code?.toUpperCase();

    if (countryCode) {
      const country = getCountryByCode(countryCode);
      return country || null;
    }
    return null;
  } catch (error) {
    console.error('Error detecting country:', error);
    return null;
  }
};
