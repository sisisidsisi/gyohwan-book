// Firebase SDK 라이브러리는 HTML 헤더에서 CDN으로 불러옵니다.
// 여기서는 초기화 및 공통 함수를 정의합니다.

// [필수 수정] 본인의 Firebase 설정값으로 교체하세요.
const firebaseConfig = {
  apiKey: "AIzaSyBw2JNkUvyGpQLiNkmFxVKQHPeONgWjZ4U",
  authDomain: "exchange-reading.firebaseapp.com",
  projectId: "exchange-reading",
  storageBucket: "exchange-reading.firebasestorage.app",
  messagingSenderId: "952128247728",
  appId: "1:952128247728:web:5bba553283f7eccc85a875",
  measurementId: "G-H6TGZMQ8Y8"
};

// Initialize Firebase (전역 변수로 설정하여 다른 HTML 파일에서 접근 가능하게 함)
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const appId = 'exchange-reading-v1';

// Google Scripts URLs
const GOOGLE_CHAT_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzd6fk5Nvwe0TDOeZaU2annQPYOxtEpKMAgiuuRphw7_zulpG0CsyW0hfLO6Hr3AOpQiA/exec";
const GOOGLE_DB_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzXbd55Uvcr6NO1Dq9v-TCow9mGfXvEqtDZ8mTFncTgWxea8ehkedjBGysCywjpDJZCig/exec";

// Constants
const THEME_COLOR = "bg-[#55B998]";
const TEXT_COLOR = "text-[#55B998]";

const KAYWON_MAJORS = [
  "공간연출과", "광고브랜드디자인과", "게임미디어과", "디지털미디어디자인과",
  "리빙디자인과", "버추얼미디어콘텐츠과", "산업디자인과", "사진예술과",
  "순수미술과", "시각디자인과", "애니메이션과", "영상디자인과",
  "융합예술과", "전시디자인과", "화훼디자인과", "건축디자인과"
];

const STATIC_RECOMMENDATIONS = [
  { title: "물고기는 존재하지 않는다", author: "룰루 밀러" },
  { title: "지구 끝의 온실", author: "김초엽" },
  { title: "채식주의자", author: "한강" },
  { title: "코스모스", author: "칼 세이건" },
  { title: "총 균 쇠", author: "재러드 다이아몬드" },
  { title: "참을 수 없는 존재의 가벼움", author: "밀란 쿤데라" },
  { title: "헤어질 결심 각본", author: "정서경" },
  { title: "돈의 속성", author: "김승호" },
  { title: "아몬드", author: "손원평" }
];

// --- Helper Functions (전역 window 객체에 등록) ---

window.fetchBookCover = async (title, author) => {
  try {
    const query = author ? `${title}+inauthor:${author}` : title;
    if (!query) return null;
    const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=1`);
    const data = await response.json();
    if (data.items && data.items.length > 0) {
      return data.items[0].volumeInfo.imageLinks?.thumbnail || null;
    }
    return null;
  } catch (error) {
    console.error("Error fetching book cover:", error);
    return null;
  }
};

window.getDailySeed = () => {
  const date = new Date();
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};

window.shuffleArray = (array, seed) => {
  let currentSeed = seed + array.length;
  let currentIndex = array.length, temporaryValue, randomIndex;
  let random = () => {
    var x = Math.sin(currentSeed++) * 10000;
    return x - Math.floor(x);
  };
  while (0 !== currentIndex) {
    randomIndex = Math.floor(random() * currentIndex);
    currentIndex -= 1;
    temporaryValue = array[currentIndex];
    array[currentIndex] = array[randomIndex];
    array[randomIndex] = temporaryValue;
  }
  return array;
};

window.getUserTags = (user) => {
  const tags = [];
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) tags.push("#아침독서러");
  else if (hour >= 22 || hour < 5) tags.push("#새벽감성");
  else tags.push("#틈틈이독서");
  if (user.major && user.major.includes("디자인")) tags.push("#디자인영감");
  else if (user.major && user.major.includes("미디어")) tags.push("#트렌드읽기");
  else tags.push("#교양쌓기");
  return tags;
};

window.syncToGoogleSheet = (type, data) => {
  if (!GOOGLE_DB_SCRIPT_URL) return;
  const payload = {
    type: type, 
    ...data,
    timestamp: new Date().toLocaleString('ko-KR')
  };
  fetch(GOOGLE_DB_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors', 
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(err => console.error("Google Sheet Sync Error:", err));
};