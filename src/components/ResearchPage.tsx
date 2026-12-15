import {useLanguage} from '../i18n';
import {WatermarkedImage} from './WatermarkedImage';

export function ResearchPage() {
  const {lang} = useLanguage();

  return (
    <div className="bg-white py-14 sm:py-20">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-center text-[#315C32] mb-10">
          {lang === 'en' ? 'R&D' : 'R&D'}
        </h1>

        <div className="space-y-7 text-base text-[#334134] leading-relaxed text-justify">
          <p>
            {lang === 'en'
              ? 'Our guiding principle in processing is “Preserving the value of nature”. Extreme processing conditions tend to lose the nutrients in fruits and vegetables especially antioxidants like vitamins and polyphenols. We do research continuously and apply knowledge in food science and technology to maintain the highest possible amount of natural bioactive components as well as the natural flavor and taste of the fruits and vegetables.'
              : 'Phương châm chế biến của chúng tôi là “Lưu giữ giá trị thiên nhiên”. Điều kiện chế biến khắc nghiệt thường làm mất đi các dưỡng chất trong rau quả, đặc biệt là các chất chống oxy hóa như vitamin và polyphenol. Chúng tôi liên tục nghiên cứu và ứng dụng tri thức khoa học – công nghệ thực phẩm nhằm bảo toàn tối đa các hoạt chất sinh học tự nhiên cũng như hương vị nguyên bản của rau quả.'}
          </p>

          <figure className="flex justify-center py-2">
            <WatermarkedImage
              src="/assets/aistudio/image_927b4102.png"
              alt={
                lang === 'en'
                  ? 'Food science and analytical research laboratory'
                  : 'Phòng thí nghiệm phân tích và nghiên cứu khoa học thực phẩm'
              }
              referrerPolicy="no-referrer"
              className="w-full max-w-[600px] h-auto rounded-xl border border-[#E5E8E0] object-cover"
            />
          </figure>

          <p>
            {lang === 'en'
              ? 'We are connected to Nong Lam University - Ho Chi Minh City as well as other academic units to do research. Besides doing R&D for ourselves, we cooperate with companies from Vietnam and other countries to do R&D on products we specialize on for them.'
              : 'Chúng tôi kết nối với Trường Đại học Nông Lâm TP. Hồ Chí Minh cũng như các đơn vị học thuật khác để thực hiện nghiên cứu. Bên cạnh hoạt động R&D cho chính mình, chúng tôi còn hợp tác cùng các doanh nghiệp tại Việt Nam và quốc tế để nghiên cứu phát triển những dòng sản phẩm thế mạnh theo nhu cầu đối tác.'}
          </p>

          <figure className="flex justify-center py-2">
            <WatermarkedImage
              src="/assets/aistudio/image_0d754053.png"
              alt={
                lang === 'en'
                  ? 'Prof. Dr. Thien Trung Le and Prof.dr.ir Katleen Raes at Ghent University laboratory'
                  : 'PGS.TS. Lê Trung Thiên cùng GS.TS. Katleen Raes tại phòng thí nghiệm Đại học Ghent, Bỉ'
              }
              referrerPolicy="no-referrer"
              className="w-full max-w-[500px] h-auto rounded-xl border border-[#E5E8E0] object-cover"
            />
          </figure>

          <p>
            {lang === 'en' ? (
              <>
                Prof. Dr. Thien Trung Le (first from the left) was at the
                laboratory of <strong>Prof.dr.ir Katleen Raes</strong> (second
                from the left, Ghent University, Belgium). They are working on
                several joint research projects on valorization of bioactive
                components and development of new products from Vietnamese plant
                materials.
              </>
            ) : (
              <>
                PGS.TS. Lê Trung Thiên (ngoài cùng bên trái) tại phòng thí
                nghiệm của <strong>GS.TS. Katleen Raes</strong> (thứ hai từ
                trái sang, Đại học Ghent, Bỉ). Hai giáo sư cùng triển khai nhiều
                dự án nghiên cứu chung về nâng cao giá trị các hoạt chất sinh học
                và phát triển sản phẩm mới từ nguồn nguyên liệu thực vật Việt
                Nam.
              </>
            )}
          </p>

          <p>
            {lang === 'en'
              ? 'Tropical fruits are not only tasty, but they are also rich in natural antioxidants like vitamins and polyphenols. Consumption of these components are linked to confirmed health beneficial effects. Processing needs to be optimized to lessen the loss or damage of these essential nutrients'
              : 'Trái cây nhiệt đới không chỉ thơm ngon mà còn giàu các chất chống oxy hóa tự nhiên như vitamin và polyphenol. Việc tiêu thụ các hợp chất này gắn liền với những lợi ích sức khỏe đã được chứng minh. Quy trình chế biến cần được tối ưu hóa để giảm thiểu sự thất thoát hoặc hư hại các dưỡng chất thiết yếu này.'}
          </p>

          <figure className="flex justify-center py-2">
            <WatermarkedImage
              src="/assets/aistudio/image_fce32043.png"
              alt={
                lang === 'en'
                  ? 'Research presentation on screening of total phenolic content'
                  : 'Báo cáo nghiên cứu sàng lọc hàm lượng polyphenol tổng số'
              }
              referrerPolicy="no-referrer"
              className="w-full max-w-[700px] h-auto rounded-xl border border-[#E5E8E0] object-cover"
            />
          </figure>

          <p>
            {lang === 'en'
              ? 'Examples of researches on extraction and application of natural colorants into food processing. This approach helps generate products possessing natural taste and flavor as well as appealing natural colors.'
              : 'Ví dụ về các nghiên cứu chiết xuất và ứng dụng chất màu tự nhiên trong chế biến thực phẩm. Hướng tiếp cận này giúp tạo ra các sản phẩm sở hữu hương vị tự nhiên cùng màu sắc bắt mắt hoàn toàn từ thiên nhiên.'}
          </p>
        </div>
      </article>
    </div>
  );
}
