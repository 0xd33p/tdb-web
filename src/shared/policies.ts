/**
 * Default policy text, replaced per page from /admin (Chính sách). The privacy text describes what
 * the code actually does: update it together with any change to what is collected or stored.
 */
export type PolicySection = { heading: string; body: string[]; list?: string[] }

export type Policy = {
  path: string
  title: string
  description: string
  updated: string
  sections: PolicySection[]
}

export const policies: Record<'privacy' | 'terms' | 'refund', Policy> = {
  privacy: {
    path: '/chinh-sach-bao-mat',
    title: 'Chính sách bảo mật',
    description: 'Trang này thu thập dữ liệu gì, dùng để làm gì và bạn có quyền gì.',
    updated: '26/12/2026',
    sections: [
      {
        heading: 'Dữ liệu được thu thập',
        body: ['Chúng tôi chỉ thu thập những gì cần để chạy trang:'],
        list: [
          'Khi bạn đăng ký nhận tin: địa chỉ email.',
          'Khi bạn đăng nhập bằng Google: tên, email, mã định danh tài khoản Google và thời điểm đăng nhập gần nhất. Chúng tôi không nhận mật khẩu của bạn.',
          'Khi mở bán: thông tin đơn hàng và giao dịch chuyển khoản (số tiền, mã đơn, nội dung, thời điểm) để xác nhận thanh toán.',
          'Nhật ký kỹ thuật của máy chủ (như địa chỉ IP, thời điểm truy cập) để vận hành và chống lạm dụng.',
        ],
      },
      {
        heading: 'Mục đích sử dụng',
        body: ['Dữ liệu được dùng để:'],
        list: [
          'Cho bạn đăng nhập và giao đúng sản phẩm bạn đã mua.',
          'Gửi thông báo về đơn hàng, và bản tin nếu bạn đã đăng ký nhận.',
          'Hỗ trợ, bảo vệ trang khỏi truy cập trái phép và thực hiện nghĩa vụ theo pháp luật.',
        ],
      },
      {
        heading: 'Cookie và đo lường',
        body: [
          'Trang chỉ đặt cookie cần thiết cho đăng nhập: một cookie tạm tối đa 10 phút trong lúc đăng nhập và một cookie phiên tối đa 30 ngày. Không dùng cookie quảng cáo.',
          'Nếu bật đo lượt truy cập, chúng tôi dùng Umami, công cụ không đặt cookie.',
          'Video được nhúng từ YouTube ở chế độ hạn chế cookie (youtube-nocookie.com). Khi trang có video hoặc khi bạn phát video, Google có thể nhận dữ liệu kỹ thuật theo chính sách của Google.',
        ],
      },
      {
        heading: 'Bên cung cấp dịch vụ',
        body: [
          'Chúng tôi không bán dữ liệu của bạn. Một phần dữ liệu được xử lý bởi các đơn vị cung cấp hạ tầng, có thể đặt ngoài Việt Nam:',
        ],
        list: [
          'Google: đăng nhập và video YouTube.',
          'Nhà cung cấp máy chủ: lưu cơ sở dữ liệu và chạy trang.',
          'Cloudflare: phân giải tên miền, bảo vệ trang và lưu trữ tệp.',
          'Resend: gửi email.',
          'SePay và ngân hàng: xác nhận chuyển khoản, khi mở bán.',
        ],
      },
      {
        heading: 'Thời gian lưu và quyền của bạn',
        body: [
          'Dữ liệu tài khoản và email nhận tin được giữ đến khi bạn yêu cầu xoá. Hồ sơ giao dịch được giữ theo thời hạn pháp luật về kế toán và thuế.',
          'Bạn có quyền xem, sửa, yêu cầu xoá dữ liệu, rút lại sự đồng ý và ngừng nhận tin. Gửi yêu cầu qua email liên hệ ở cuối trang; chúng tôi xử lý trong thời hạn pháp luật quy định.',
        ],
      },
    ],
  },
  terms: {
    path: '/dieu-khoan',
    title: 'Điều khoản sử dụng',
    description: 'Điều kiện khi dùng trang và dùng workflow đã mua.',
    updated: '26/12/2026',
    sections: [
      {
        heading: 'Sản phẩm',
        body: [
          'Workflow là sản phẩm số: một tệp nén gồm hướng dẫn, cấu hình và mã để bạn tự chạy trên máy của mình bằng công cụ AI như Claude hoặc Codex.',
          'Phí của công cụ và dịch vụ bên thứ ba (mô hình AI, giọng đọc, tạo hình) không nằm trong giá bán. Yêu cầu và chi phí ước tính được ghi trên trang của từng workflow.',
        ],
      },
      {
        heading: 'Bạn được làm',
        body: ['Khi đã mua, bạn được:'],
        list: [
          'Dùng workflow để làm video cho kênh của bạn.',
          'Dùng workflow để làm video theo đơn cho khách hàng của bạn.',
          'Chỉnh sửa workflow cho nhu cầu của chính bạn.',
        ],
      },
      {
        heading: 'Bạn không được làm',
        body: ['Giấy phép cấp cho người mua và không chuyển nhượng. Bạn không được:'],
        list: [
          'Bán lại, cho thuê, chia sẻ hoặc đăng công khai tệp workflow, kể cả bản đã chỉnh sửa.',
          'Giao tệp workflow cho khách hàng của bạn; họ chỉ nhận video.',
          'Dùng workflow để tạo nội dung vi phạm pháp luật hoặc xâm phạm quyền của người khác.',
        ],
      },
      {
        heading: 'Video bạn tạo ra',
        body: [
          'Video bạn làm bằng workflow là của bạn, trong phạm vi điều khoản của các công cụ bên thứ ba bạn sử dụng. Bạn chịu trách nhiệm về nội dung, bản quyền tư liệu đưa vào và việc tuân thủ quy định của nền tảng đăng tải.',
          'Chúng tôi không cam kết lượt xem, doanh thu hay việc video được bật kiếm tiền.',
        ],
      },
      {
        heading: 'Tài khoản và thay đổi',
        body: [
          'Tài khoản dùng cho một người. Chúng tôi có thể khoá tài khoản khi phát hiện chia sẻ tệp hoặc gian lận thanh toán.',
          'Khi điều khoản thay đổi, ngày cập nhật ở đầu trang được sửa. Đơn đã mua áp dụng điều khoản tại thời điểm mua. Điều khoản này theo pháp luật Việt Nam.',
        ],
      },
    ],
  },
  refund: {
    path: '/hoan-tien',
    title: 'Chính sách hoàn tiền',
    description: 'Khi nào được hoàn tiền cho workflow đã mua.',
    updated: '26/12/2026',
    sections: [
      {
        heading: 'Nguyên tắc',
        body: [
          'Workflow là tệp số, đã tải về thì không thu hồi được. Vì vậy chúng tôi không hoàn tiền sau khi bạn đã tải, trừ trường hợp tệp lỗi nêu dưới đây hoặc pháp luật yêu cầu khác.',
        ],
      },
      {
        heading: 'Được hoàn tiền khi',
        body: ['Bạn được hoàn tiền trong các trường hợp:'],
        list: [
          'Tệp hỏng, thiếu hoặc không chạy được theo đúng hướng dẫn và yêu cầu đã ghi trên trang sản phẩm, và chúng tôi không khắc phục được trong 7 ngày kể từ khi nhận thông báo.',
          'Bạn bị tính tiền trùng cho cùng một đơn.',
          'Bạn đã chuyển khoản nhưng không nhận được sản phẩm và chúng tôi không giao được.',
        ],
      },
      {
        heading: 'Cách yêu cầu',
        body: [
          'Gửi email liên hệ ở cuối trang kèm mã đơn và mô tả lỗi (ảnh chụp hoặc nhật ký, đã xoá khoá API). Nên gửi sớm nhất có thể sau khi mua.',
        ],
      },
    ],
  },
}
