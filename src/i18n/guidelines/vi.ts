import type { CommunityGuidelinesTranslation } from '../types';

export const communityGuidelinesVi: CommunityGuidelinesTranslation = {
  heroBadge: 'Tiêu Chuẩn An Toàn Cộng Đồng Toàn Cầu',
  heroOfficialUpdate: 'Chính Sách Chính Thức Của JivLaw',
  heroTitle: 'Nguyên Tắc Cộng Đồng JivLaw',
  heroDescription:
    'Các nguyên tắc này giúp JivLaw luôn là một không gian sáng tạo an toàn, hòa nhập, tôn trọng pháp luật và quyền lợi của mọi người dùng. Tất cả quy định được thực thi công bằng, minh bạch và nhất quán cho mọi nhà sáng tạo và người xem.',
  menuDesc: 'Quy tắc an toàn nội dung, báo cáo, kiểm duyệt và chế tài cộng đồng',
  searchPlaceholder: 'Tìm chủ đề quy tắc (ví dụ: bản quyền, phát trực tiếp, khiếu nại, spam)...',
  searchAria: 'Tìm kiếm chủ đề Nguyên Tắc Cộng Đồng',
  clearSearchAria: 'Xóa tìm kiếm',
  quickNavHeading: 'Điều Hướng Nhanh ({count} Danh Mục)',
  emptySearchTitle: 'Không tìm thấy chủ đề phù hợp',
  emptySearchHint:
    'Hãy thử từ khóa khác như "bạo lực", "bản quyền", "báo cáo" hoặc "chế tài".',
  showAllCategoriesBtn: 'Hiển Thị Tất Cả Danh Mục',
  sectionPrefix: 'MỤC',
  allowedExamplesTitle: 'Ví Dụ Được Phép',
  prohibitedExamplesTitle: 'Ví Dụ Vi Phạm Bị Cấm',
  footerCommitment:
    'Khi sử dụng dịch vụ của JivLaw, mọi người dùng đồng ý giữ gìn đạo đức cộng đồng, tôn trọng các nhà sáng tạo khác và tuân thủ pháp luật hiện hành.',
  backToTopBtn: 'Lên Đầu Trang',
  defaultBackLabel: 'Quay lại',
  backToProfileBtn: 'Quay lại Hồ sơ',
  backToSettingsBtn: 'Quay lại Cài đặt',
  sections: [
    {
      id: 'allowed-vs-prohibited',
      number: '01',
      title: 'Nội Dung Được Phép và Không Được Phép',
      subtitle: 'Tiêu chuẩn cốt lõi về sự sáng tạo, an toàn công cộng và tính lành mạnh của cộng đồng JivLaw.',
      summary:
        'JivLaw khuyến khích những biểu đạt sáng tạo chân thực, giàu thông tin, giải trí và tôn trọng lẫn nhau. Nội dung đăng tải không được đe dọa đến an toàn thể chất, sức khỏe tinh thần hoặc an ninh pháp lý của người khác.',
      details: [
        'Nội dung giáo dục, nghệ thuật, âm nhạc, hài kịch, ẩm thực, nhật ký đời sống, thể thao và đánh giá sản phẩm luôn được hoan nghênh miễn là tuân thủ pháp luật hiện hành.',
        'Nội dung cổ súy tự gây thương tích, thông tin sai lệch về y tế hoặc tình huống khẩn cấp gây nguy hiểm tính mạng, hoặc quảng bá hàng hóa bất hợp pháp sẽ bị gỡ bỏ.',
      ],
      allowedExamples: [
        'Video hướng dẫn sáng tạo, giáo dục kỹ năng số, biểu diễn vũ đạo hoặc đưa tin sự kiện cộng đồng địa phương.',
        'Nội dung giải trí và thử thách an toàn, không gây chấn thương hay hư hại tài sản công cộng.',
      ],
      prohibitedExamples: [
        'Thử thách nguy hiểm (trò chơi gây ngạt thở, lái xe liều lĩnh hoặc đùa nghịch với lửa tại khu vực nguy hiểm).',
        'Tuyên bố chữa bệnh giả mạo khiến người bệnh từ chối cấp cứu hoặc tung tin đồn thất thiệt về thiên tai.',
      ],
    },
    {
      id: 'harassment-violence',
      number: '02',
      title: 'Quấy Rối, Bắt Nạt, Đe Dọa và Bạo Lực',
      subtitle: 'Bảo vệ nhân phẩm và sự an toàn cá nhân.',
      summary:
        'JivLaw nghiêm cấm mọi hình thức bắt nạt, quấy rối có chủ đích, đe dọa, tung thông tin cá nhân (doxxing), tống tiền và tôn vinh bạo lực hoặc tự làm hại bản thân.',
      details: [
        'Không tấn công liên tục cá nhân hoặc nhà sáng tạo khác thông qua video, Duet/Stitch mang tính xúc phạm, bình luận hoặc tin nhắn trực tiếp.',
        'Chia sẻ thông tin cá nhân nhạy cảm khi chưa có sự đồng ý (địa chỉ nhà, số giấy tờ tùy thân, thông tin ngân hàng hoặc số điện thoại riêng) là hành vi vi phạm nghiêm trọng.',
        'Nội dung mô tả bạo lực cực đoan, ngược đãi động vật hoặc khuyến khích tự tử đều bị nghiêm cấm tuyệt đối.',
      ],
      allowedExamples: [
        'Phê bình mang tính xây dựng đối với tác phẩm công khai, chính sách hoặc vấn đề xã hội mà không công kích cá nhân hay đe dọa.',
        'Chiến dịch nâng cao nhận thức về sức khỏe tâm thần và hỗ trợ phục hồi cho nạn nhân bị bắt nạt.',
      ],
      prohibitedExamples: [
        'Đe dọa an toàn thể chất của người khác trong phần bình luận hoặc kích động người theo dõi tấn công tập thể một tài khoản.',
        'Tiết lộ địa chỉ nhà hoặc số điện thoại riêng tư của người dùng khác khi chưa được phép (doxxing).',
      ],
    },
    {
      id: 'sexual-content',
      number: '03',
      title: 'Nội Dung Khiêu Dâm và Tình Dục Bị Cấm',
      subtitle: 'Giữ cho JivLaw luôn an toàn và phù hợp với đông đảo người dùng.',
      summary:
        'Nội dung khiêu dâm rõ ràng, hành vi tình dục, nội dung kích dục lệch lạc, dịch vụ mại dâm và hình ảnh/video nhạy cảm không có sự đồng thuận (bao gồm sản phẩm AI/deepfake giả mạo) bị nghiêm cấm hoàn toàn trên JivLaw.',
      details: [
        'Ảnh khỏa thân rõ ràng và mô tả hành vi tình dục bị cấm trên video, ảnh đại diện, ảnh bìa video và phát trực tiếp.',
        'Lệnh cấm bao gồm cả hành vi chào mời hoặc gắn liên kết dẫn tới dịch vụ tình dục trả phí và nội dung người lớn bên ngoài.',
        'Phát tán hình ảnh hoặc video nhạy cảm khi chưa có sự đồng ý sẽ dẫn đến xóa tài khoản vĩnh viễn ngay lập tức.',
      ],
      allowedExamples: [
        'Tài liệu giáo dục sức khỏe sinh sản mang tính khoa học và không chứa hình ảnh nhạy cảm rõ ràng.',
        'Tư liệu mỹ thuật cổ điển, thể thao dưới nước hoặc nội dung thời trang phù hợp nơi công cộng.',
      ],
      prohibitedExamples: [
        'Video hoặc hình ảnh khỏa thân rõ ràng, cảnh quan hệ tình dục, hoặc âm thanh/văn bản khiêu dâm trắng trợn.',
        'Quảng cáo dịch vụ môi giới tình dục trong tiểu sử hồ sơ, chú thích bài đăng hoặc tin nhắn (Hộp thư).',
      ],
    },
    {
      id: 'child-safety',
      number: '04',
      title: 'Bảo Vệ Trẻ Em và An Toàn Người Dùng',
      subtitle: 'Chính sách không khoan nhượng để bảo vệ trẻ vị thành niên.',
      summary:
        'JivLaw áp dụng chính sách không khoan nhượng nghiêm ngặt đối với mọi hình thức bóc lột trẻ em, tài liệu lạm dụng tình dục trẻ em (CSAE/CSAM), dụ dỗ (grooming) hoặc nội dung gây nguy hiểm cho trẻ vị thành niên.',
      details: [
        'Mọi tài liệu mang tính tình dục hóa trẻ vị thành niên—bao gồm hình ảnh, hoạt hình, văn bản hoặc liên kết—sẽ bị gỡ bỏ ngay lập tức và báo cáo tới cơ quan thực thi pháp luật.',
        'Nghiêm cấm liên hệ với trẻ vị thành niên để dụ dỗ, ép buộc, tống tiền hoặc yêu cầu gửi hình ảnh/video riêng tư.',
        'Không được để trẻ em và thanh thiếu niên xuất hiện trong nội dung có nguy cơ thể chất, sử dụng chất cấm hoặc bóc lột thương mại.',
      ],
      allowedExamples: [
        'Nội dung thân thiện với gia đình, hoạt động học tập và tài năng nghệ thuật hoặc âm nhạc an toàn của trẻ nhỏ có sự giám sát của phụ huynh.',
        'Giáo dục an toàn kỹ thuật số cho phụ huynh và thanh thiếu niên nhằm phòng chống tội phạm mạng.',
      ],
      prohibitedExamples: [
        'Mọi tài liệu bóc lột trẻ em, bình luận mang tính tình dục nhắm vào trẻ vị thành niên hoặc hành vi dụ dỗ trong Hộp thư.',
        'Quay cảnh trẻ vị thành niên thực hiện các pha mạo hiểm rủi ro cao để câu lượt xem hoặc nhận quà.',
      ],
    },
    {
      id: 'hate-speech',
      number: '05',
      title: 'Phát Ngôn Thù Ghét và Phân Biệt Đối Xử',
      subtitle: 'Tôn trọng sự đa dạng về sắc tộc, tôn giáo, chủng tộc, giới tính và xuất thân.',
      summary:
        'Chúng tôi không dung thứ phát ngôn thù ghét làm hạ thấp phẩm giá con người, cổ súy định kiến gây hại hoặc kích động bạo lực nhắm vào cá nhân hay nhóm người dựa trên các đặc điểm được bảo vệ.',
      details: [
        'Các đặc điểm được bảo vệ bao gồm sắc tộc, chủng tộc, tôn giáo, tín ngưỡng, quốc tịch, giới tính, khuyết tật thể chất hoặc tinh thần, tuổi tác và tình trạng y tế.',
        'Từ ngữ miệt thị, phi nhân hóa, phủ nhận tội ác chống lại loài người và biểu tượng của các nhóm thù ghét hoặc cực đoan đều bị cấm.',
      ],
      allowedExamples: [
        'Thảo luận lịch sử khách quan, đối thoại liên văn hóa hoặc giáo dục hòa bình về quyền con người.',
        'Tác phẩm nghệ thuật hoặc báo chí ghi nhận nỗ lực chống phân biệt đối xử mà không cổ súy thù hận.',
      ],
      prohibitedExamples: [
        'Gọi các nhóm sắc tộc hoặc tôn giáo bằng từ ngữ xúc phạm hay đánh đồng họ là mối đe dọa của xã hội.',
        'Kích động tẩy chay, trục xuất hoặc bạo lực đối với người khuyết tật hoặc các cộng đồng thiểu số.',
      ],
    },
    {
      id: 'fraud-spam-illegal',
      number: '06',
      title: 'Lừa Đảo, Spam và Hoạt Động Bất Hợp Pháp',
      subtitle: 'Bảo vệ người dùng khỏi tội phạm tài chính, giả mạo lừa đảo và thao túng nền tảng.',
      summary:
        'JivLaw nghiêm cấm lừa đảo tài chính, liên kết giả mạo (phishing), cờ bạc bất hợp pháp, buôn bán hàng cấm, spam tự động và thao túng tương tác giả tạo.',
      details: [
        'Mọi giao dịch trên Jivlo Market, hoạt động ví Xu và tặng quà cho nhà sáng tạo phải được thực hiện trung thực qua các tính năng chính thức.',
        'Cấm sử dụng bot, kịch bản tự động hoặc nhiều tài khoản để tăng ảo lượt xem, lượt thích, bình luận hoặc người theo dõi.',
        'Nghiêm cấm quảng bá cờ bạc trực tuyến bất hợp pháp, ma túy, vũ khí trái phép hoặc dịch vụ tấn công mạng.',
      ],
      allowedExamples: [
        'Quảng bá hộ kinh doanh nhỏ, sản phẩm số hoặc dịch vụ hợp pháp trên Jivlo Market với giá cả và mô tả trung thực.',
        'Chia sẻ liên kết hồ sơ năng lực hoặc cửa hàng chính thức của bạn ở mức hợp lý mà không spam hàng loạt.',
      ],
      prohibitedExamples: [
        'Gửi liên kết giả mạo hứa hẹn "Nhận Xu JivLaw Miễn Phí" nhằm đánh cắp thông tin đăng nhập của người dùng.',
        'Quảng cáo trang web cá độ, lừa đảo đầu tư siêu lợi nhuận tức thì hoặc xả bình luận lặp đi lặp lại.',
      ],
    },
    {
      id: 'copyright-impersonation',
      number: '07',
      title: 'Vi Phạm Bản Quyền và Mạo Danh',
      subtitle: 'Tôn trọng tác phẩm gốc của nhà sáng tạo và tính xác thực của tài khoản.',
      summary:
        'Hãy tôn trọng quyền sở hữu trí tuệ của các nhà sáng tạo khác và tuyệt đối không mạo danh cá nhân khác, người nổi tiếng, thương hiệu hoặc nhân viên chính thức của JivLaw.',
      details: [
        'Chỉ tải lên video, âm thanh và hình ảnh do chính bạn tạo ra hoặc có quyền sử dụng hợp pháp (bao gồm thư viện âm thanh chính thức của JivLaw và tính năng Duet/Stitch).',
        'Tài khoản không được sử dụng tên, ảnh hoặc tiểu sử gây hiểu lầm rằng đây là hồ sơ chính thức của bên khác hoặc đại diện JivLaw.',
        'Tài khoản nhại lại (parody) hoặc tài khoản người hâm mộ phải ghi rõ trạng thái này trong tiểu sử để tránh gây nhầm lẫn.',
      ],
      allowedExamples: [
        'Sử dụng tính năng Duet, Stitch hoặc âm thanh chính thức của JivLaw đồng thời ghi nhận nhà sáng tạo gốc.',
        'Tài khoản cộng đồng người hâm mộ ghi rõ nhãn "Tài khoản Fan" trong tiểu sử hồ sơ.',
      ],
      prohibitedExamples: [
        'Tải xuống video của nhà sáng tạo khác rồi xóa ghi công và đăng lại như tác phẩm của chính mình.',
        'Dùng tên như "Quản trị viên JivLaw Chính Thức" để yêu cầu người dùng cung cấp mã OTP hoặc mật khẩu.',
      ],
    },
    {
      id: 'live-and-interaction',
      number: '08',
      title: 'Quy Tắc Phát Trực Tiếp và Tương Tác Người Dùng',
      subtitle: 'Tiêu chuẩn an toàn cho tương tác thời gian thực qua Live, Bình luận và Hộp thư.',
      summary:
        'Phát trực tiếp, khu vực bình luận và tin nhắn Hộp thư phải luôn là không gian thân thiện, an toàn, không có sự bóc lột hoặc quấy rối.',
      details: [
        'Chủ phòng Live có trách nhiệm kiểm soát buổi phát sóng của mình, bao gồm tắt tiếng hoặc mời ra những người xem có hành vi quấy rối hay spam.',
        'Cấm phát trực tiếp khi đang điều khiển phương tiện giao thông hoặc thực hiện các hành động gây nguy hiểm cho bản thân và người khác.',
        'Nghiêm cấm hứa hẹn phần thưởng giả mạo hoặc gây áp lực buộc người xem tặng Xu/Quà bằng sự lừa dối hay thao túng cảm xúc.',
      ],
      allowedExamples: [
        'Buổi hỏi đáp với nhà sáng tạo, biểu diễn nhạc acoustic, trò chuyện cộng đồng hoặc hướng dẫn nấu ăn trực tiếp.',
        'Chủ phòng sử dụng công cụ kiểm duyệt người xem để giữ khung trò chuyện Live văn minh, thoải mái.',
      ],
      prohibitedExamples: [
        'Tổ chức buổi Live gian dối như "Gửi quà để tham gia bốc thăm trúng thưởng giả mạo".',
        'Gửi spam hoặc tin nhắn quấy rối liên tục vào Hộp thư của người dùng đã từ chối tương tác.',
      ],
    },
    {
      id: 'how-to-report',
      number: '09',
      title: 'Cách Báo Cáo Video, Bình Luận và Tài Khoản',
      subtitle: 'Các bước nhanh chóng giúp giữ cộng đồng JivLaw an toàn và đáng tin cậy.',
      summary:
        'Mọi người dùng đều có thể báo cáo kín đáo nội dung hoặc hành vi vi phạm ngay trong ứng dụng. Danh tính người báo cáo không bao giờ được tiết lộ cho bên bị báo cáo.',
      details: [
        'Báo cáo Video: Trên Bảng tin hoặc trình phát video, nhấn nút Chia sẻ / Tùy chọn khác, chọn biểu tượng Báo cáo (Cờ), chọn loại vi phạm và gửi.',
        'Báo cáo Bình luận: Mở ngăn bình luận trên video, chọn Báo cáo tại bình luận vi phạm để đưa vào hàng đợi kiểm duyệt.',
        'Báo cáo hoặc Chặn Tài khoản: Mở trang Hồ sơ của người dùng đó, sau đó nhấn biểu tượng Báo cáo (Cờ) để báo cáo tài khoản hoặc chọn Chặn để ngừng ngay mọi tương tác.',
      ],
      allowedExamples: [
        'Báo cáo video lừa đảo giả mạo hoặc bình luận thù ghét bằng cách chọn đúng danh mục vi phạm.',
        'Sử dụng tính năng Chặn trong Hồ sơ hoặc Cài đặt để ngăn chặn ngay tin nhắn hoặc quyền truy cập từ tài khoản gây rối.',
      ],
      prohibitedExamples: [
        'Tổ chức báo cáo sai sự thật hàng loạt nhằm đánh sập tài khoản của nhà sáng tạo đối thủ khi không có vi phạm.',
      ],
    },
    {
      id: 'moderation-and-appeals',
      number: '10',
      title: 'Hệ Thống Kiểm Duyệt, Xem Xét Báo Cáo và Khiếu Nại',
      subtitle: 'Thực thi minh bạch được hỗ trợ bởi bảo mật đa tầng và đánh giá của con người.',
      summary:
        'JivLaw vận hành kiến trúc bảo mật ba lớp kết hợp phát hiện tự động để phòng ngừa sớm, kiểm duyệt viên con người để đánh giá bối cảnh và kiểm tra giám sát chính sách.',
      details: [
        'Hệ thống tự động gắn cờ các dấu hiệu spam, lừa đảo hoặc nội dung rủi ro để kiểm tra nhanh, trong khi các chế tài vĩnh viễn đối với tài khoản luôn phải qua xác minh chính sách và kiểm duyệt của con người có lưu nhật ký kiểm toán.',
        'Mọi báo cáo của người dùng được xem xét khách quan dựa trên bằng chứng, bối cảnh giáo dục/báo chí và lịch sử tài khoản.',
        'Quyền Khiếu Nại: Nếu nội dung của bạn bị gỡ bỏ hoặc tài khoản bị hạn chế và bạn cho rằng có sự nhầm lẫn, bạn có thể gửi yêu cầu xem xét lại (khiếu nại) qua Trung tâm Trợ giúp kèm giải thích bối cảnh.',
      ],
      allowedExamples: [
        'Gửi đơn khiếu nại lịch sự giải thích rằng video nhằm mục đích giáo dục an toàn hoặc đưa tin tức xác thực.',
      ],
      prohibitedExamples: [
        'Liên tục tạo tài khoản mới để né tránh quá trình xem xét hoặc chế tài đang áp dụng (lách lệnh cấm).',
      ],
    },
    {
      id: 'enforcement-sanctions',
      number: '11',
      title: 'Cảnh Báo, Hạn Chế Tính Năng, Đình Chỉ và Xóa Tài Khoản',
      subtitle: 'Thực thi công bằng, chừng mực, tương xứng và nhất quán.',
      summary:
        'Mọi vi phạm đều được xử lý công bằng và nhất quán tùy theo mức độ nghiêm trọng và lịch sử vi phạm của tài khoản, từ nhắc nhở giáo dục đến xóa vĩnh viễn.',
      details: [
        'Cấp độ 1 — Cảnh Báo Chính Thức & Gỡ Nội Dung: Áp dụng cho vi phạm nhẹ lần đầu; nội dung vi phạm bị ẩn hoặc gỡ kèm thông báo giải thích lý do.',
        'Cấp độ 2 — Hạn Chế Tính Năng Tạm Thời: Giới hạn tạm thời quyền đăng video, phát Live, bình luận hoặc nhắn tin (ví dụ: từ 24 giờ đến 7 ngày).',
        'Cấp độ 3 — Đình Chỉ Tài Khoản Tạm Thời: Tài khoản bị tạm khóa khi tiếp tục tái phạm sau khi đã nhận cảnh báo.',
        'Cấp độ 4 — Xóa Tài Khoản Vĩnh Viễn: Áp dụng ngay lập tức đối với vi phạm đặc biệt nghiêm trọng (bóc lột trẻ em, đe dọa bạo lực thực tế, lừa đảo có tổ chức) hoặc tái phạm nhiều lần nghiêm trọng.',
      ],
      allowedExamples: [
        'Người dùng sau khi nhận cảnh báo lần đầu đã điều chỉnh nội dung đăng tải về sau và tiếp tục sáng tạo bình thường.',
      ],
      prohibitedExamples: [
        'Phớt lờ nhiều lần cảnh báo chính thức và tiếp tục lặp lại hành vi spam, phát ngôn thù ghét hoặc đăng tải lừa đảo.',
      ],
    },
  ],
};
