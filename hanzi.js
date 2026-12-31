// 汉字 hints for Sino-Vietnamese (Hán-Việt) words, shared by every page.
// Key: the Vietnamese word in lower case (exactly as it appears in a lesson word, sidebar word or vocab entry).
// Value: the simplified-Chinese source characters, one per syllable (e.g. "điện thoại": "电话"). When only part of a
// compound is Sino-Vietnamese, write that part, a space, then its characters ("nhà vệ sinh": "vệ sinh 卫生").
// A key ending in "@text" only applies when the English meaning contains that text (for words with two unrelated meanings).
// Only add words whose Chinese origin is well established; never add native Vietnamese words. See docs/chinese-conventions.md.
const HAN = {
  "dự án": "预案",
  "yêu cầu": "要求",
  "mục tiêu": "目标",
  "thời gian": "时间",
  "dịch vụ": "役务",
  "sản phẩm": "产品",
  "giới thiệu": "介绍",
  "chất lượng": "质量",
  "cung cấp": "供给",
  "miễn phí": "免费",
  "bác sĩ": "博士",
  "bệnh viện": "病院",
  "bạn": "伴",
  "bị": "被",
  "cảm": "感",
  "cảnh sát": "警察",
  "cảm ơn": "感恩",
  "chủ nhật": "主日",
  "công ty": "公司",
  "chỉ@only": "只",
  "cửa hàng": "hàng 行",
  "cuối tuần": "tuần 旬",
  "địa chỉ": "地址",
  "điện thoại": "电话",
  "đường@sugar": "糖",
  "đồng nghiệp": "同业",
  "đầu": "头",
  "đau đầu": "đầu 头",
  "hành lý": "行李",
  "hiểu": "晓",
  "hộ chiếu": "护照",
  "học": "学",
  "giáo viên": "教员",
  "khách sạn": "客栈",
  "kỹ sư": "技师",
  "không": "空",
  "làm thủ tục": "thủ tục 手续",
  "mã": "马",
  "nhà vệ sinh": "vệ sinh 卫生",
  "phòng": "房",
  "quá": "过",
  "quán cà phê": "quán 馆",
  "sâm": "参",
  "sinh viên": "生员",
  "số": "数",
  "thư": "书",
  "thực đơn": "食单",
  "tiếng việt": "Việt 越",
  "tiền": "钱",
  "trà": "茶",
  "văn phòng": "文房",
  "trả tiền": "tiền 钱",
  "tại sao": "tại 在",
  "thứ": "次",
  "thứ mấy": "thứ 次",
  "tiền mặt": "tiền 钱",
  "mỗi": "每",
  "tính tiền": "tiền 钱",
  "triệu": "兆",
  "xe": "车",
  "xe máy": "xe 车",
};
// Look up the hint for a word: returns "" when there is none.
function han(vi, en) {
  const k = String(vi).normalize("NFC").toLowerCase().replace(/[?!.,…]/g, "").replace(/\s+/g, " ").trim();
  if (HAN[k]) return HAN[k];
  for (const [key, v] of Object.entries(HAN)) { const [w, need] = key.split("@"); if (need && w === k && String(en || "").includes(need)) return v; }
  return "";
}
