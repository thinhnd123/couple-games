export const PIXEL_TYPES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'landmark', label: 'Địa danh' },
  { id: 'character', label: 'Nhân vật' },
];

export const PIXEL_ORIGINS = [
  { id: 'all', label: 'Khắp nơi' },
  { id: 'vn', label: '🇻🇳 Việt Nam' },
  { id: 'intl', label: '🌍 Quốc tế' },
];

export const pixelItems = [
  // Địa danh Việt Nam
  {
    id: 'lm-vn-1',
    type: 'landmark',
    origin: 'vn',
    name: 'Vịnh Hạ Long',
    hint: 'Di sản thiên nhiên với hàng nghìn đảo đá vôi ở Quảng Ninh.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Ha_Long_Bay%2C_Vietnam.jpg/640px-Ha_Long_Bay%2C_Vietnam.jpg',
    options: ['Vịnh Hạ Long', 'Phố cổ Hội An', 'Đảo Phú Quốc', 'Đèo Hải Vân'],
  },
  {
    id: 'lm-vn-2',
    type: 'landmark',
    origin: 'vn',
    name: 'Phố cổ Hội An',
    hint: 'Nổi tiếng với đèn lồng rực rỡ và nhà cổ mái ngói rêu phong.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Hoi_An_lanterns.jpg/640px-Hoi_An_lanterns.jpg',
    options: ['Phố cổ Hội An', 'Huế Kinh Thành', 'Nhà thờ Đức Bà', 'Tràng An'],
  },
  // Địa danh Quốc tế
  {
    id: 'lm-intl-1',
    type: 'landmark',
    origin: 'intl',
    name: 'Tháp Eiffel',
    hint: 'Biểu tượng sắt thép cao hơn 300m tại Paris, Pháp.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg/480px-Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg',
    options: ['Tháp Eiffel', 'Đấu trường La Mã', 'Tháp Big Ben', 'Tượng Nữ thần Tự do'],
  },
  {
    id: 'lm-intl-2',
    type: 'landmark',
    origin: 'intl',
    name: 'Kim tự tháp Giza',
    hint: 'Công trình cổ đại gắn liền với Ai Cập.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Kheops_Pyramid.jpg/640px-Kheops_Pyramid.jpg',
    options: ['Kim tự tháp Giza', 'Machu Picchu', 'Vạn Lý Trường Thành', 'Taj Mahal'],
  },
  // Nhân vật Việt Nam
  {
    id: 'ch-vn-1',
    type: 'character',
    origin: 'vn',
    name: 'Chủ tịch Hồ Chí Minh',
    hint: 'Lãnh tụ khai sinh nước Việt Nam Dân chủ Cộng hòa.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Ho_Chi_Minh_1946.jpg/480px-Ho_Chi_Minh_1946.jpg',
    options: ['Chủ tịch Hồ Chí Minh', 'Trần Hưng Đạo', 'Nguyễn Du', 'Võ Nguyên Giáp'],
  },
  {
    id: 'ch-vn-2',
    type: 'character',
    origin: 'vn',
    name: 'Sơn Tùng M-TP',
    hint: 'Ca sĩ V-Pop nổi tiếng với các bản hit như Lạc trôi, Em của ngày hôm qua.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Son_Tung_M-TP_2018.jpg/480px-Son_Tung_M-TP_2018.jpg',
    options: ['Sơn Tùng M-TP', 'Đen Vâu', 'Hà Anh Tuấn', 'Trấn Thành'],
  },
  // Nhân vật Quốc tế
  {
    id: 'ch-intl-1',
    type: 'character',
    origin: 'intl',
    name: 'Albert Einstein',
    hint: 'Nhà vật lý lý thuyết nổi tiếng với thuyết tương đối.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Albert_Einstein_Head.jpg/480px-Albert_Einstein_Head.jpg',
    options: ['Albert Einstein', 'Isaac Newton', 'Nikola Tesla', 'Leonardo da Vinci'],
  },
  {
    id: 'ch-intl-2',
    type: 'character',
    origin: 'intl',
    name: 'Taylor Swift',
    hint: 'Nữ ca sĩ - nhạc sĩ nhạc pop toàn cầu người Mỹ.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%28cropped%29.png/480px-Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%28cropped%29.png',
    options: ['Taylor Swift', 'Ariana Grande', 'Billie Eilish', 'Beyoncé'],
  },
];