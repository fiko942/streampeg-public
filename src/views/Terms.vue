<script setup>
import MainHeaderVue from "../components/MainHeader.vue";
import config from '@/config'
import Footer from '@/components/Footer.vue'
import { useHead } from 'unhead'

useHead({
  meta: [
    { name: 'description', content: 'Baca dan pahami Syarat dan Ketentuan penggunaan StreamPEG, solusi streaming berbasis cloud yang mendukung YouTube, Facebook, Instagram, Shopee, Twitch, TikTok, Twitter, dan LinkedIn. Aturan yang mengatur penggunaan layanan kami dengan jelas dan transparan.' },
    { name: 'keywords', content: 'Terms StreamPEG, Syarat dan Ketentuan StreamPEG, ketentuan penggunaan StreamPEG, solusi streaming berbasis cloud, YouTube streaming, Facebook streaming, Instagram streaming, Shopee streaming, Twitch streaming, TikTok streaming, Twitter streaming, LinkedIn streaming, kebijakan penggunaan, aturan layanan' }
  ],
})
</script>

<template>
  <MainHeaderVue />
  <div class="terms-page pb-10">
    <div class="bg-gradient pt-16 w-full py-16">
      <div class="small-container">
        <b class="text-center text-gray-900 flex w-fit mx-auto text-2xl [text-shadow:_0_1px_0_rgb(0_0_0_/_40%)]">Ketentuan
          dan Kebijakan Layanan</b>
        <p class="text-center [text-shadow:_0_1px_0_rgb(0_0_0_/_40%)] text-gray-600 font-bold text-lg mt-4">Peraturan {{
          config.app.name }} dibuat untuk kenyamanan yang berlaku untuk semua pelanggan. Dengan menggunakan layanan dari
          {{ config.app.name }} berarti Anda telah setuju untuk aturan ini.</p>
      </div>
    </div>
    <div class="small-container mt-12 flex flex-col gap-10">
      <section class="section" id="pendahuluan">
        <div class="title text-2xl font-bold">Pendahuluan</div>
        <p class="content mt-3 text-gray-500">
          Terms of Service atau Ketentuan dan Kebijakan Layanan merupakan hal utama dalam hubungan Anda dengan {{
            config.app.name }}.
          Dengan menggunakan layanan {{ config.app.name }}, Anda setuju terhadap seluruh Syarat dan Kebijakan Layanan
          yang tertera pada dokumen ini.<br /><br />
          Layanan disediakan untuk perorangan atau organisasi resmi (dalam dokumen ini disebutkan sebagai Pelanggan,
          Subscriber, atau Anda). Dengan menggunakan layanan
          {{ config.app.name }}, Anda setuju untuk mematuhi seluruh Ketentuan dan Kebijakan Layanan. Jika Anda tidak
          setuju untuk mematuhi Ketentuan dan Kebijakan Layanan,
          Anda diharuskan untuk membatalkan account Anda secepatnya dan tidak diperkenankan menggunakan atau mencoba
          menggunakan layanan {{ config.app.name }}.
          <dd class="mt-5 ml-8">
            <li style="list-style-type: decimal;">Anda akan menjamin dan membuat kami tetap terjamin dan tidak
              membahayakan kami dari dan terhadap pelanggaran Anda pada klaim apapun yang diajukan kepada kami
              oleh pihak ketiga sebagai akibat penyediaan Layanan kepada Anda oleh kami dan penggunaan Anda terhadap
              Layanan.</li>
            <li style="list-style-type: decimal;">Jika Anda melanggar suatu Ketentuan dan Kebijakan dan Anda tidak dapat
              mengubahnya dalam tujuh (7) hari setelah pemberitahuan tertulis dari kami tentang penetapan
              pelanggaran, kami dapat menghentikan Perjanjian ini segera.</li>
            <li style="list-style-type: decimal;">Jika Anda adalah sebuah perusahaan dan jatuh ke dalam kondisi
              likuidasi karena pailit, memperoleh penunjukan dari Administrator, penerima administratif, atau memasuki
              kondisi rencana
              sukarela dengan para kreditur Anda, kami berhak untuk menghentikan pernjanjian ini segera.</li>
            <li style="list-style-type: decimal;">Pada penghentian Perjanjian ini atau penangguhan Layanan, kami berhak
              untuk segera memblokir dan menghapus semua data yang berkaitan dengan akun Anda dan atau menyimpan data
              tersebut untuk periode tertentu sesuai dengan batas waktu yang telah kami tentukan, agar memberi
              kesempatan Anda mengumpulkan data-data tersebut dengan biaya Anda, tergantung dari
              pembayaran penuh jumlah yang dapat dibayarkan kepada kami.</li>
          </dd>
        </p>
      </section>
      <section class="section" id="perubahan">
        <div class="title text-2xl font-bold">Perubahan</div>
        <p class="content mt-3 text-gray-500">
          Ketentuan dan Kebijakan ini dapat diubah dalam bentuk apa saja dan kapan saja oleh {{ config.app.name }}.
          Penggunaan layanan yang tetap Anda
          lakukan secara berlanjut, maka akan dianggap setuju terhadap perubahan tersebut. Jika Anda tidak ingin
          melanjutkan menggunakan layanan kami karena perubahan tersebut,
          Anda dapat melakukan permintaan untuk mengakhiri penggunaan layanan {{ config.app.name }}.
        </p>
      </section>
      <section class="section" id="jangka-waktu">
        <div class="title text-2xl font-bold">Jangka Waktu</div>
        <p class="content mt-3 text-gray-500">
          Layanan ini tersedia selama Anda ingin menggunakannya, juga kami berhak untuk menghentikan layanan apabila
          Anda menggunakannya dengan cara yang melanggar
          persyaratan penggunaan.
        </p>
      </section>
      <section class="section" id="tanggung-jawab">
        <div class="title text-2xl font-bold">Tanggung Jawab</div>
        <p class="content mt-3 text-gray-500">
          <dd class="text-gray-500 ml-8">
            <li>Untuk semua kegiatan atau informasi yang berhubungan dengan pihak ketiga, dalam hal ini verifikasi
              google, midtrans, dan cloudflare tidak menjadi tanggung jawab kami dan dapat diselesaikan oleh pihak yang
              bersangkutan.</li>
            <li>Anda bertanggung jawab penuh terhadap penggunaan layanan Anda sendiri. Selain informasi, produk, atau
              layanan yang disediakan oleh {{ config.app.name }}
              tidak mendukung maupun bertanggung jawab terhadap akurasi konten dari pihak ketiga, dan Anda setuju bahwa
              {{ config.app.name }} tidak bertanggung jawab untuk
              segala kerugian atau kerusakan yang disebabkan oleh penggunaan Anda atas kepercayaan terhadap konten
              tersebut. Anda memiliki tanggung jawab terhadap informasi
              atau konten yang Anda posting di internet, termasuk namun tidak terbatas pada posting ke situs web baik
              yang berada di peralatan {{ config.app.name }} maupun tidak, posting ke news group, dan partisipasi
              di sesi chat online manapun. Anda setuju untuk menanggung kerugian dan menjaga {{ config.app.name }} dan
              seluruh karyawannya, dan customer dan pelanggan lain terhadap klaim, kerugian, biaya, tanggung jawab,
              kerusakan, dan biaya yang timbul dari postingan Anda.
            </li>
            <li>
              Melanjutkan identifikasi spesifik pada konten yang diduga melanggar dan di lokasi {{ config.app.name }}
              tempat konten itu ditemukan. Setelah menerima
              pemberitahuan tertulis, {{ config.app.name }} secepatnya akan menghapus dan memblokir akses konten yang
              diduga melanggar dan memberikan pemberitahuan kepada orang
              yang melakukan posting konten tersebut. Jika {{ config.app.name }} menerima pemberitahuan dari orang itu
              yang menunjukkan bahwa pengaduan pelanggaran terjadi
              karena kesalahan atau salah identifikasi, maka {{ config.app.name }} akan mengirim Anda salinan
              pemberitahuan tersebut. Kecuali Anda memberitahukan {{ config.app.name }}
              tindakan pengadilan yang sesuai untuk menahan tuduhan pelanggaran, maka konten tersebut akan dikembalikan
              atau dengan kebijakan, bisa diakses kembali.
            </li>
            <li>Anda setuju untuk bertanggung jawab terhadap segala kerusakan atau hilangnya layanan yang membahayakan
              {{ config.app.name }} sebagai akibat dari spamming atau pelanggaran lain.
              Kerusakan ini termasuk, namun tidak terbatas pada, sistem shutdown, serangan balasan atau pembanjiran
              data, dan hilangnya susunan peering. Anda setuju bahwa {{ config.app.name }} dapat mengajukan klaim
              melawan Anda di pengadilan.</li>
            <li>{{ config.app.name }} tidak bertanggung jawab dan dibebaskan dari tuntutan ganti rugi atas kesalahan
              pengiriman data atau lambatnya lalu lintas data.</li>
          </dd>
        </p>
      </section>
      <section class="section" id="penangguhan-dan-pemberhentian">
        <div class="title text-2xl font-bold">Penangguhan dan Pemberhentian</div>
        <p class="content mt-3 text-gray-500">
          Anda menyetujui {{ config.app.name }} memiliki hak dengan atau tanpa pemberitahuan, menangguhkan atau
          menghentikan akun Anda setelah kejadian pertama atau berikutnya dari salah satu hal berikut:
          <dd class="text-gray-500 ml-8">
            <li>Menggunakan layanan dengan cara yang merupakan pelanggaran peraturan yang berlaku secara hukum, perintah
              pengadilan, tarif, peraturan, atau perjanjian
              (termasuk, tidak terbatas pada, kekayaan intelektual, komunikasi, privasi, pidana, atau hukum
              internasional).</li>
            <li>Menggunakan layanan dengan cara yang dimaksudkan untuk menyalahgunakan atau melanggar privasi atau hak
              milik orang lain.</li>
            <li>Membantu secara langsung atau tidak langsung dalam menyebarluaskan materi yang memiliki hak cipta secara
              ilegal.</li>
            <li>Menggunakan layanan dalam usaha untuk menembus keamanan jaringan komputer manapun (termasuk layanan itu
              sendiri), untuk mengakses akun, file, dan data vital lainnya yang bukan milik anda.</li>
            <li>Menggunakan layanan sedemikian rupa untuk melakukan pemalsuan atau mempresentasikan ulang header,
              alamat, identitas lain pada e-mail atau situs web, dan menggunakan cara lain untuk menyamarkan identitas
              atau lokasi pengirim. Hal ini termasuk proxy.</li>
            <li>Tidak ada tagihan kredit yang diberikan dalam periode penangguhan. Dalam kasus penghentian penangguhan
              layanan Anda, {{ config.app.name }} dengan kebijakannya sendiri
              dapat mempertahankan setiap jumlah yang telah Anda bayarkan untuk penggunaan layanan sebagai penutup
              kerusakan tindakan Anda.</li>
          </dd>
        </p>
      </section>
      <section class="section" id="perselisihan">
        <div class="title text-2xl font-bold">Perselisihan</div>
        <p class="content mt-3 text-gray-500">
          <dd class="ml-8">
            <li>{{ config.app.name }} berhak menuntut ganti rugi atas tindakan pelanggaran dan pencemaran nama baik yang
              dilakukan oleh pelanggan.</li>
            <li>perselisihan antara pengguna layanan Reseller dan atau pihak yang bekerja sama dengan pelanggan tidak
              menjadi tanggung jawab kami, {{ config.app.name }} hanya sebagai perantara diantara kedua belah pihak.</li>
          </dd>
        </p>
      </section>
      <section class="section" id="privacy-policy">
        <div class="title text-2xl font-bold">Kebijakan Privasi</div>
        <p class="content mt-3 text-gray-500">
          Pihak {{ config.app.name }} akan menjaga privasi data Anda dengan tidak akan memberikan data vital atau
          informasi pribadi lain dari pelanggan ke pihak ketiga
          manapun tanpa izin terlebih dahulu dari pelanggan yang bersangkutan, atau sebagaimana diperlukan dalam
          pengadilan yang sesuai atau instruksi administratif, termasuk panggilan sidang resmi, atau sebagaimana
          yang diperlukan untuk mengajukan layanan. Kecuali bilamana ada permintaan dari pihak wewenang yang meminta
          informasi akun Anda untuk diperlukan investigasi, proses hukum atau pelanggaran undang undang ITE.
        </p>
      </section>
      <section class="section" id="promosi">
        <div class="title text-2xl font-bold">Promosi</div>
        <p class="content mt-3 text-gray-500">
          Anda menyetujui untuk dilakukan pengiriman email berupa konten promo, informasi berupa artikel atau konten dan
          invoice untuk tagihan dari {{ config.app.name }} dengan jangka waktu yang tidak terbatas atau selama email
          anda terdaftar pada layanan {{ config.app.name }}.
        </p>
      </section>
    </div>
  </div>
  <Footer></Footer>
</template>

<style src="@/styles/Terms.scss"></style>