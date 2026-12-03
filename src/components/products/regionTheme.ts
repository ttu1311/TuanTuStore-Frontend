import type { IconName } from "@/components/ui/Icon";
import type { Region } from "@/types";

// Màu nhấn và biểu tượng của từng miền ở trang Sản phẩm (nút lọc miền, nhãn miền trên thẻ sản phẩm).
// Màu lấy từ bảng màu của web: Bắc = xanh chè (che), Trung = cà phê (brown), Nam = hổ phách (gold).
// Chữ trắng chỉ đặt trên nền đủ đậm: che, brown và gold-ink (≥ 6:1). Chữ màu miền chỉ đặt trên nền nhạt cùng tông (≥ 5:1).
// Viết trọn vẹn từng class (không ghép chuỗi) để Tailwind nhìn thấy chúng.
export const regionTheme: Record<
  Region,
  {
    icon: IconName;
    chip: string; // nhãn nhỏ trên nền nhạt
    dot: string; // chấm màu miền (thẻ sản phẩm trên điện thoại, thay cho nhãn chữ)
    buttonOn: string; // nút lọc miền đang chọn
    buttonOff: string;
  }
> = {
  bac: {
    icon: "mountain",
    chip: "bg-che-soft text-che",
    dot: "bg-che",
    buttonOn: "border-che bg-che text-white",
    buttonOff: "border-line bg-white text-ink hover:border-che hover:text-che",
  },
  trung: {
    icon: "waves",
    chip: "bg-brown-soft text-brown",
    dot: "bg-brown",
    buttonOn: "border-brown bg-brown text-white",
    buttonOff: "border-line bg-white text-ink hover:border-brown hover:text-brown",
  },
  nam: {
    icon: "sprout",
    chip: "bg-gold-soft text-gold-ink",
    dot: "bg-gold",
    buttonOn: "border-gold-ink bg-gold-ink text-white",
    buttonOff: "border-line bg-white text-ink hover:border-gold-ink hover:text-gold-ink",
  },
};
