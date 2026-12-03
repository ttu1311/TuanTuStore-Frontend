import type { IconName } from "@/components/ui/Icon";
import type { Region } from "@/types";

// Màu nhấn và biểu tượng của từng miền ở trang Sản phẩm (thẻ miền, nút lọc miền, nhãn miền trên thẻ sản phẩm).
// Màu lấy từ bảng màu của web: Bắc = xanh chè (che), Trung = cà phê (brown), Nam = hổ phách (gold).
// Chữ trắng chỉ đặt trên nền đủ đậm: che, brown và gold-ink (≥ 6:1). Chữ màu miền chỉ đặt trên nền nhạt cùng tông (≥ 5:1).
// Viết trọn vẹn từng class (không ghép chuỗi) để Tailwind nhìn thấy chúng.
export const regionTheme: Record<
  Region,
  {
    icon: IconName;
    tagline: string; // dòng mô tả ngắn trên thẻ miền
    chip: string; // nhãn nhỏ trên nền nhạt
    dot: string; // chấm màu miền (thẻ sản phẩm trên điện thoại, thay cho nhãn chữ)
    iconTile: string; // ô vuông chứa biểu tượng trên thẻ miền
    cardOn: string; // thẻ miền đang chọn
    cardOff: string; // thẻ miền chưa chọn
    buttonOn: string; // nút lọc miền đang chọn
    buttonOff: string;
    glow: string; // vệt màu mờ ở góc thẻ miền
    text: string;
  }
> = {
  bac: {
    icon: "mountain",
    tagline: "Chè, ô mai, bánh gai và những món của vùng núi, đồng bằng sông Hồng",
    chip: "bg-che-soft text-che",
    dot: "bg-che",
    iconTile: "bg-che text-white",
    cardOn: "border-che bg-che-soft shadow-card",
    cardOff: "border-line bg-white hover:border-che/60",
    buttonOn: "border-che bg-che text-white",
    buttonOff: "border-line bg-white text-ink hover:border-che hover:text-che",
    glow: "bg-che/[0.07]",
    text: "text-che",
  },
  trung: {
    icon: "waves",
    tagline: "Nem chua, mè xửng, nước mắm… đậm đà vị nắng gió miền Trung",
    chip: "bg-brown-soft text-brown",
    dot: "bg-brown",
    iconTile: "bg-brown text-white",
    cardOn: "border-brown bg-brown-soft shadow-card",
    cardOff: "border-line bg-white hover:border-brown/60",
    buttonOn: "border-brown bg-brown text-white",
    buttonOff: "border-line bg-white text-ink hover:border-brown hover:text-brown",
    glow: "bg-brown/[0.07]",
    text: "text-brown",
  },
  nam: {
    icon: "sprout",
    tagline: "Trái cây, khô cá, bánh pía và hương vị trù phú của miền sông nước",
    chip: "bg-gold-soft text-gold-ink",
    dot: "bg-gold",
    iconTile: "bg-gold-ink text-white",
    cardOn: "border-gold-ink bg-gold-soft shadow-card",
    cardOff: "border-line bg-white hover:border-gold",
    buttonOn: "border-gold-ink bg-gold-ink text-white",
    buttonOff: "border-line bg-white text-ink hover:border-gold-ink hover:text-gold-ink",
    glow: "bg-gold/[0.10]",
    text: "text-gold-ink",
  },
};
