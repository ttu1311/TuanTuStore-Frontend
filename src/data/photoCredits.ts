// Ghi công ảnh sản phẩm (Wikimedia Commons), hiện ở /thong-tin/nguon-anh.
// Khớp với mục "Credits" trong README.md: thêm hay đổi ảnh thì sửa cả hai nơi.

export type PhotoCredit = {
  product: string; // tên món mẫu dùng ảnh này
  image: string; // đường dẫn trong public
  title: string; // tên tệp trên Wikimedia Commons
  author: string;
  license: string;
  url: string; // trang của ảnh trên Wikimedia Commons
  illustration?: boolean; // ảnh cùng loại sản phẩm, không chụp tại địa phương trong tên món (hoặc trang nguồn không ghi nơi chụp)
  note?: string;
};

export type PhotoCreditGroup = { heading: string; photos: PhotoCredit[] };

// Giấy phép -> trang nội dung giấy phép ("Phạm vi công cộng" không có)
export const licenseUrls: Record<string, string> = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 2.5": "https://creativecommons.org/licenses/by-sa/2.5/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC0": "https://creativecommons.org/publicdomain/zero/1.0/",
};

export const photoCreditGroups: PhotoCreditGroup[] = [
  {
    heading: "Ảnh sản phẩm Miền Bắc",
    photos: [
      { product: "Bánh cáy làng Nguyễn", image: "/images/p-banh-cay-lang-nguyen.jpg", title: "Bánh cáy", author: "Nguyễn Thanh Quang", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_c%C3%A1y.JPG", note: "Chụp ở làng Nguyễn (Thái Bình cũ)." },
      { product: "Bánh đậu xanh Hải Dương", image: "/images/p-banh-dau-xanh-hai-duong.jpg", title: "Bánh đậu xanh", author: "Hoangkid", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_%C4%91%E1%BA%ADu_xanh.jpg", note: "Sản phẩm của một hãng ở Hải Dương." },
      { product: "Bánh gai Ninh Giang", image: "/images/p-banh-gai-ninh-giang.jpg", title: "Banh gai 3", author: "Phó Nháy", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:Banh_gai_3.jpg", illustration: true, note: "Bánh gai Nam Định; đã tăng nhẹ độ tương phản và độ đậm màu." },
      { product: "Bưởi Đoan Hùng", image: "/images/p-buoi-doan-hung.jpg", title: "Pomelo fruit", author: "Ivar Leidus", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Pomelo_fruit.jpg", illustration: true, note: "Đã mở rộng nền ở trên và dưới cho vuông ảnh." },
      { product: "Chả mực Hạ Long", image: "/images/p-cha-muc-ha-long.jpg", title: "Chả mực", author: "Hoangkid (Đặng Thái Hoàng)", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Ch%E1%BA%A3_m%E1%BB%B1c.jpg", note: "Chụp ở Hạ Long." },
      { product: "Chè Shan tuyết Mộc Châu", image: "/images/p-che-shan-tuyet-moc-chau.jpg", title: "Che Shan tuyet", author: "VuThiAnh", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:Che_Shan_tuyet.JPG", illustration: true, note: "Chè Shan tuyết chụp ở Hà Nội." },
      { product: "Cơm cháy Ninh Bình", image: "/images/p-com-chay-ninh-binh.jpg", title: "Cơm cháy Ninh Bình", author: "Nguyễn Thanh Quang", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:C%C6%A1m_ch%C3%A1y_Ninh_B%C3%ACnh.JPG" },
      { product: "Gạo tám Điện Biên", image: "/images/p-gao-tam-dien-bien.jpg", title: "JasmineRice", author: "Henningklevjer", license: "CC BY-SA 2.5", url: "https://commons.wikimedia.org/wiki/File:JasmineRice.jpg", illustration: true },
      { product: "Hạt dẻ Trùng Khánh", image: "/images/p-hat-de-trung-khanh-v2.jpg", title: "Chestnuts roasted", author: "Achromatic", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Chestnuts_roasted.jpg", illustration: true, note: "Ảnh gốc nhỏ (530 px)." },
      { product: "Hoa hồi Lạng Sơn", image: "/images/p-hoa-hoi-lang-son.jpg", title: "Dried Star Anise Fruit Seeds", author: "Sanjay Acharya", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Dried_Star_Anise_Fruit_Seeds.jpg", illustration: true },
      { product: "Long nhãn Hưng Yên", image: "/images/p-long-nhan-hung-yen.jpg", title: "Seedless longan jerky", author: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Seedless_longan_jerky.jpg", illustration: true, note: "Chụp ở Trung Quốc." },
      { product: "Mật ong bạc hà Mèo Vạc", image: "/images/p-mat-ong-bac-ha-meo-vac-v2.jpg", title: "Antiguan honey products at an exhibition in Saint Lucia", author: "Chính phủ Antigua và Barbuda", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:Antiguan_honey_products_at_an_exhibition_in_Saint_Lucia.jpg", illustration: true, note: "Chụp ở một triển lãm tại Saint Lucia." },
      { product: "Miến dong Bình Liêu", image: "/images/p-mien-dong-binh-lieu-v3.jpg", title: "Canna noodles (Canna edulis)", author: "Michael Hermann", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Canna_noodles_(Canna_edulis).JPG", illustration: true, note: "Miến làm từ bột dong riềng phơi ở Na Rì (Bắc Kạn cũ), không phải Bình Liêu; đã cắt lấy phần miến." },
      { product: "Ô mai chanh đào", image: "/images/p-o-mai.jpg", title: "O mai chanh com", author: "VuThiAnh", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:O_mai_chanh_com.JPG", illustration: true, note: "Ô mai chanh cốm, một loại ô mai gần giống." },
      { product: "Quế Văn Yên", image: "/images/p-que-van-yen.jpg", title: "Cassia bark - (2)", author: "trophygeek", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Cassia_bark_-_(2).jpg", illustration: true },
      { product: "Thảo quả Lai Châu", image: "/images/p-thao-qua-lai-chau.jpg", title: "Dried Yunnan grass fruit", author: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Dried_Yunnan_grass_fruit.jpg", illustration: true, note: "Chụp ở Trung Quốc." },
      { product: "Thịt trâu gác bếp Sơn La", image: "/images/p-thit-trau-gac-bep.jpg", title: "Thịt trâu gác bếp Tả Phìn Hồ", author: "GiangLy", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Th%E1%BB%8Bt_tr%C3%A2u_g%C3%A1c_b%E1%BA%BFp_T%E1%BA%A3_Ph%C3%ACn_H%E1%BB%93.jpg", illustration: true, note: "Chụp ở Tả Phìn Hồ (Hà Giang cũ), không phải Sơn La." },
      { product: "Chè Tân Cương Thái Nguyên", image: "/images/p-tra-thai-nguyen.jpg", title: "Tra sen - Vietnamese Lotus Tea", author: "VuThiAnh", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:Tra_sen_-_Vietnamese_Lotus_Tea.JPG", illustration: true, note: "Chè Việt Nam chụp ở Hà Nội, không phải chè Tân Cương." },
      { product: "Tương Bần", image: "/images/p-tuong-ban-v3.jpg", title: "Chum ủ tương Bần, Hưng Yên, 2024", author: "Truyền hình Hưng Yên (HYTV)", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Chum_%E1%BB%A7_t%C6%B0%C6%A1ng_B%E1%BA%A7n,_H%C6%B0ng_Y%C3%AAn,_2024.png" },
      { product: "Vải thiều sấy Lục Ngạn", image: "/images/p-vai-thieu-say-luc-ngan.jpg", title: "Dried lychee (1)", author: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Dried_lychee_(1).jpg", illustration: true, note: "Chụp ở Trung Quốc." },
    ],
  },
  {
    heading: "Ảnh sản phẩm Miền Trung",
    photos: [
      { product: "Nem chua Thanh Hóa", image: "/images/p-nem-chua-thanh-hoa.jpg", title: "Nem chua", author: "Ron Diggity", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Nem_chua.jpg", illustration: true, note: "Nem chua ở một nhà hàng, chưa rõ có phải nem Thanh Hóa." },
      { product: "Kẹo cu đơ Hà Tĩnh", image: "/images/p-keo-cu-do-ha-tinh.jpg", title: "KeoCudo", author: "Lưu Ly (vi.wikipedia)", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:KeoCudo.JPG", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Khoai deo Quảng Bình", image: "/images/p-khoai-deo-quang-binh-v2.jpg", title: "Hoshi-imo 001", author: "Ocdp", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Hoshi-imo_001.jpg", illustration: true, note: "Khoai lang sấy kiểu Nhật (hoshi-imo)." },
      { product: "Chè vằng Quảng Trị", image: "/images/p-che-vang-quang-tri.jpg", title: "Chè vằng", author: "Viethavvh", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Ch%C3%A8_v%E1%BA%B1ng.jpg", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Mè xửng Huế", image: "/images/p-me-xung-hue.jpg", title: "Caramelo de mango con sésamo y maní · Vietnam", author: "Seba Della y Sole Bossio", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Caramelo_de_mango_con_s%C3%A9samo_y_man%C3%AD_%C2%B7_Vietnam.jpg", note: "Kẹo mè chụp ở Huế." },
      { product: "Bánh tráng Đại Lộc", image: "/images/p-banh-trang-dai-loc.jpg", title: "Handmade rice paper wrappers drying on bamboo mats", author: "Wanderingspoon", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Handmade_rice_paper_wrappers_drying_on_bamboo_mats.jpg", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Tỏi Lý Sơn", image: "/images/p-toi-ly-son-v2.jpg", title: "Garlic bulbs and cloves", author: "Ivar Leidus", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Garlic_bulbs_and_cloves.jpg", illustration: true },
      { product: "Hồ tiêu Chư Sê", image: "/images/p-ho-tieu-chu-se.jpg", title: "Black Peppercorns (4422070187)", author: "Ryan Snyder", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Black_Peppercorns_(4422070187).jpg", illustration: true },
      { product: "Nho sấy Ninh Thuận", image: "/images/p-nho-say-ninh-thuan-v2.jpg", title: "2023 Rodzynki (1)", author: "Jacek Halicki", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:2023_Rodzynki_(1).jpg", illustration: true },
      { product: "Mực một nắng Nha Trang", image: "/images/p-muc-mot-nang-nha-trang.jpg", title: "Phan Thiết ng25th7n2023 (mực một nắng Phan Thiết) (2)", author: "Phương Huy", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Phan_Thi%E1%BA%BFt_ng25th7n2023_(m%E1%BB%B1c_m%E1%BB%99t_n%E1%BA%AFng_Phan_Thi%E1%BA%BFt)_(2).jpg", illustration: true, note: "Mực một nắng Phan Thiết, không phải Nha Trang." },
      { product: "Dâu tây sấy dẻo Đà Lạt", image: "/images/p-dau-tay-say-da-lat.jpg", title: "Dried Strawberries", author: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Dried_Strawberries.jpg", illustration: true, note: "Chụp ở Trung Quốc." },
      { product: "Cà phê Khe Sanh", image: "/images/p-ca-phe-khe-sanh-v2.jpg", title: "Roasted coffee beans in white bowl", author: "Alorin", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Roasted_coffee_beans_in_white_bowl.png", illustration: true },
      { product: "Yến sào Khánh Hòa", image: "/images/p-yen-sao-khanh-hoa.jpg", title: "Yến sào thô", author: "Yensaolocoi", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Y%E1%BA%BFn_s%C3%A0o_th%C3%B4.jpg", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Đường phèn Quảng Ngãi", image: "/images/p-duong-phen-quang-ngai.jpg", title: "Đường phèn dạng hạt", author: "Southern Vietnam", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:%C4%90%C6%B0%E1%BB%9Dng_ph%C3%A8n_d%E1%BA%A1ng_h%E1%BA%A1t.jpg", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Bánh khô mè Cẩm Lệ", image: "/images/p-banh-kho-me-v2.jpg", title: "Sesame biscuits", author: "GeorgeTan#5 signs off", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Sesame_biscuits.jpg", illustration: true },
      { product: "Cà phê hạt Buôn Ma Thuột", image: "/images/p-ca-phe-v2.jpg", title: "Roasted coffee beans", author: "MarkSweep", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:Roasted_coffee_beans.jpg", illustration: true },
      { product: "Mạch nha Thi Phổ", image: "/images/p-mach-nha-thi-pho.jpg", title: "Maltose syrup", author: "FotoosVanRobin", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Maltose_syrup.jpg", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Bò một nắng Krông Pa", image: "/images/p-bo-mot-nang-krong-pa.jpg", title: "Beef sticks drying in the sun", author: "Basile Morin", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Beef_sticks_drying_in_the_sun.jpg", illustration: true, note: "Chụp ở Lào." },
      { product: "Nước mắm Phan Thiết", image: "/images/p-nuoc-mam-phan-thiet-v2.jpg", title: "Sauce de poisson", author: "Assassas77", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Sauce_de_poisson.jpg", illustration: true, note: "Một bát nước mắm, không có nhãn." },
      { product: "Cam Vinh", image: "/images/p-cam-vinh.jpg", title: "Cam Vinh - một loại cam đặc sản Nghệ An", author: "Hangphuong86", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Cam_Vinh_-_m%E1%BB%99t_lo%E1%BA%A1i_cam_%C4%91%E1%BA%B7c_s%E1%BA%A3n_Ngh%E1%BB%87_An.JPG", note: "Đã cắt bỏ tem truy xuất nguồn gốc." },
    ],
  },
  {
    heading: "Ảnh sản phẩm Miền Nam",
    photos: [
      { product: "Bánh tráng phơi sương Trảng Bàng", image: "/images/p-banh-trang-phoi-suong-v2.jpg", title: "Bánh tráng TB", author: "Vietcuongdao", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_tr%C3%A1ng_TB.jpg", illustration: true, note: "Đã cắt lấy chồng bánh tráng; không rõ nơi chụp." },
      { product: "Hạt điều rang muối Bình Phước", image: "/images/p-hat-dieu-binh-phuoc.jpg", title: "Hạt điều Bình Phước, tháng 12 năm 2016 (1)", author: "Phương Huy", license: "Phạm vi công cộng", url: "https://commons.wikimedia.org/wiki/File:H%E1%BA%A1t_%C4%91i%E1%BB%81u_B%C3%ACnh_Ph%C6%B0%E1%BB%9Bc,_th%C3%A1ng_12_n%C4%83m_2016_(1).jpg" },
      { product: "Khô cá dứa Cần Giờ", image: "/images/p-kho-ca-dua-can-gio-v2.jpg", title: "Khô cá tra", author: "Bùi Thụy Đào Nguyên", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Kh%C3%B4_c%C3%A1_tra.jpg", illustration: true, note: "Khô cá tra (họ hàng gần của cá dứa) ở miền Nam." },
      { product: "Nem Lai Vung", image: "/images/p-nem-lai-vung.jpg", title: "Nem chua Lai Vung", author: "TUIBAJAVE", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Nem_chua_Lai_Vung.jpg" },
      { product: "Hạt sen sấy Đồng Tháp", image: "/images/p-hat-sen-dong-thap.jpg", title: "Hạt sen và táo tàu ng30th6n2022 (2)", author: "Phương Huy", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:H%E1%BA%A1t_sen_v%C3%A0_t%C3%A1o_t%C3%A0u_ng30th6n2022_(2).jpg", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Hủ tiếu khô Mỹ Tho", image: "/images/p-hu-tieu-my-tho-v2.jpg", title: "Rice vermicelli", author: "Popo le Chien", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Rice_vermicelli.jpg", illustration: true, note: "Sợi gạo khô." },
      { product: "Lạp xưởng Sóc Trăng", image: "/images/p-lap-xuong-soc-trang-v2.jpg", title: "Sichuan sausages", author: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Sichuan_sausages.jpg", illustration: true, note: "Lạp xưởng Tứ Xuyên, chụp ở Trung Quốc." },
      { product: "Mắm cá lóc Châu Đốc", image: "/images/p-mam-chau-doc.jpg", title: "Mắm cá lóc", author: "Bùi Thụy Đào Nguyên", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:M%E1%BA%AFm_c%C3%A1_l%C3%B3c.JPG" },
      { product: "Đường thốt nốt An Giang", image: "/images/p-duong-thot-not-v2.jpg", title: "Palmsugar", author: "Badagnani", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Palmsugar.jpg", illustration: true, note: "Đường thốt nốt của Thái Lan." },
      { product: "Xoài cát Hòa Lộc", image: "/images/p-xoai-cat-hoa-loc.jpg", title: "Xoài cát Hòa Lộc", author: "Hungda", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Xo%C3%A0i_c%C3%A1t_H%C3%B2a_L%E1%BB%99c.JPG", note: "Xoài Hòa Lộc ở một chợ tại Cần Thơ." },
      { product: "Dừa sáp Cầu Kè", image: "/images/p-dua-sap-cau-ke.jpg", title: "Dừa sáp Cầu Kè, Trà Vinh.", author: "Dongson.vmvn", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:D%E1%BB%ABa_s%C3%A1p_C%E1%BA%A7u_K%C3%A8,_Tr%C3%A0_Vinh..jpg" },
      { product: "Bánh pía Sóc Trăng", image: "/images/p-banh-pia-v2.jpg", title: "Bánh pía 02", author: "Nguyễn Thanh Quang", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:B%C3%A1nh_p%C3%ADa_02.JPG", illustration: true, note: "Không rõ nơi chụp." },
      { product: "Nước mắm cá cơm Phú Quốc", image: "/images/p-nuoc-mam-v2.jpg", title: "Phu quoc fabication de nuoc mam", author: "ntt", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Phu_quoc_fabication_de_nuoc_mam.jpg", note: "Thùng ủ nước mắm ở Phú Quốc; đã cắt ảnh." },
      { product: "Muối tôm Tây Ninh", image: "/images/p-muoi-tom-tay-ninh.jpg", title: "Khu nghỉ dưỡng ở Cái Bè (khu nhà ăn, muối tôm Tây Ninh phơi khô)", author: "Phương Huy", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Khu_ngh%E1%BB%89_d%C6%B0%E1%BB%A1ng_%E1%BB%9F_C%C3%A1i_B%C3%A8_(khu_nh%C3%A0_%C4%83n,_mu%E1%BB%91i_t%C3%B4m_T%C3%A2y_Ninh_ph%C6%A1i_kh%C3%B4).jpg", illustration: true, note: "Muối tôm Tây Ninh đang phơi, chụp ở Cái Bè; đã cắt sát." },
      { product: "Cua biển Năm Căn", image: "/images/p-cua-bien-nam-can.jpg", title: "Cua Cà Mau bán trên đường NS, ng30th7n2023 (3)", author: "Phương Huy", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Cua_C%C3%A0_Mau_b%C3%A1n_tr%C3%AAn_%C4%91%C6%B0%E1%BB%9Dng_NS,_ng30th7n2023_(3).jpg" },
      { product: "Tôm khô Rạch Gốc", image: "/images/p-tom-kho-rach-goc.jpg", title: "Đặc sản Tôm khô Cà Mau", author: "Dongson.vmvn", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:%C4%90%E1%BA%B7c_s%E1%BA%A3n_T%C3%B4m_kh%C3%B4_C%C3%A0_Mau.jpg" },
      { product: "Ba khía muối Rạch Gốc", image: "/images/p-ba-khia-muoi.jpg", title: "Ba khía muối", author: "Baoothersks", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Ba_kh%C3%ADa_mu%E1%BB%91i.jpg", note: "Ảnh gốc nhỏ (cạnh ngắn 577 px)." },
      { product: "Khô cá bổi U Minh", image: "/images/p-kho-ca-boi.jpg", title: "Khô cá sặc rằn", author: "Bùi Thụy Đào Nguyên", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Kh%C3%B4_c%C3%A1_s%E1%BA%B7c_r%E1%BA%B1n.jpg", note: "Đã cắt ảnh; cá chụp ở một chợ tại Bạc Liêu." },
      { product: "Mật ong rừng U Minh Hạ", image: "/images/p-mat-ong-u-minh-ha.jpg", title: "Honey Bottle", author: "JJ Harrison", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Honey_Bottle.jpg", note: "Chai mật ong nói chung; đã mở rộng nền cho vuông ảnh." },
      { product: "Kẹo dừa Bến Tre", image: "/images/p-keo-dua-ben-tre.jpg", title: "Ben Tre Cocoa-coconut candy (1)", author: "Fumikas Sagisavas", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Ben_Tre_Cocoa-coconut_candy_(1).jpg", note: "Kẹo dừa ca cao Bến Tre; đã cắt ảnh." },
    ],
  },
];
