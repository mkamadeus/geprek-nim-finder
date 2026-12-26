<template>
  <article
    prose="~ dark:invert"
    max-w-none
  >
    <h2 class="text-2xl font-bold mb-4 mt-0">
      Kredit
    </h2>

    <p class="mb-4">
      Salam geprek! 🍗🔥
    </p>

    <p class="mb-4">
      Geprek NIM Finder ITB dibuat oleh <strong>mkamadeus</strong> (13518035),
      terinspirasi dari NIM Finder lain yang dibuat oleh pengembang ITB lainnya.
    </p>

    <div class="mb-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
      <h3 class="font-semibold mb-2 mt-0">
        Inspirasi dari:
      </h3>
      <ul class="my-0 text-sm">
        <li><strong>yonasadiel</strong> (13516030)</li>
        <li><strong>ashura</strong> (13517099)</li>
        <li><strong>jonesnapoleon</strong> (13518086)</li>
      </ul>
    </div>

    <div class="mb-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
      <h3 class="font-semibold mb-2 mt-0">
        Terima kasih kepada:
      </h3>
      <ul class="my-0 text-sm">
        <li><strong>yonasadiel</strong> (13516030) - pioneer & ide fitur</li>
        <li><strong>soikon</strong> (18217006) - domain & implementasi teknis</li>
        <li><strong>graciellavl</strong> (18219075) - ide fitur & review UI/UX</li>
        <li><strong>stefanuslamlo</strong> (13519101) - ide fitur</li>
        <li><strong>ilovenoodles</strong> (13520029) - scraping & data cleaning</li>
      </ul>
    </div>

    <h2 class="text-2xl font-bold mb-4 mt-8">
      Cara Penggunaan
    </h2>

    <p class="mb-4">
      Cari nama dan NIM mahasiswa ITB dengan mengetik minimal 2 karakter. Angkatan yang
      lebih lama dari batas angkatan di <NuxtLink to="/settings">Pengaturan</NuxtLink> tidak
      ditampilkan, kecuali jika tahun angkatan dipilih atau diketik, atau jika Anda memilih
      untuk menampilkannya. Data yang ditampilkan bersifat publik dan tidak mengandung informasi
      pribadi sensitif. Tekan <code class="help-code">/</code> untuk langsung ke kolom pencarian,
      dan <code class="help-code">Esc</code> untuk mengosongkannya.
    </p>

    <div class="space-y-4">
      <div class="border-l-4 border-teal-500 pl-4">
        <h3 class="text-lg font-semibold mb-1 mt-0">
          Pencarian NIM
        </h3>
        <p class="text-sm my-0">
          Masukkan NIM lengkap atau sebagian. Contoh:
          <code class="help-code">13518035</code> atau
          <code class="help-code">13518</code>.
        </p>
      </div>

      <div class="border-l-4 border-teal-500 pl-4">
        <h3 class="text-lg font-semibold mb-1 mt-0">
          Pencarian Nama
        </h3>
        <p class="text-sm my-0">
          Masukkan nama lengkap atau sebagian, urutan kata bebas. Contoh:
          <code class="help-code">muhammad</code> atau
          <code class="help-code">muh</code>.
          Salah ketik sedikit tidak masalah:
          <code class="help-code">muhamad</code> juga menemukan Muhammad.
        </p>
      </div>

      <div class="border-l-4 border-teal-500 pl-4">
        <h3 class="text-lg font-semibold mb-1 mt-0">
          Pencarian Fakultas/Jurusan
        </h3>
        <p class="text-sm my-0">
          Gunakan kode fakultas atau jurusan + tahun angkatan. Contoh:
          <code class="help-code">IF18</code>,
          <code class="help-code">MA 20</code>, atau
          <code class="help-code">FTI2019</code>.
        </p>
      </div>

      <div class="border-l-4 border-teal-500 pl-4">
        <h3 class="text-lg font-semibold mb-1 mt-0">
          Filter Lanjutan
        </h3>
        <p class="text-sm my-0">
          Klik tombol <strong>Filter</strong> di samping kolom pencarian, lalu pilih satu atau
          beberapa jurusan, fakultas, dan angkatan.
          Hasil cukup cocok dengan salah satu jurusan dan salah satu angkatan yang dipilih.
          Klik filter yang terpasang untuk menghapusnya. Hasil juga bisa diurutkan menurut nama,
          NIM, atau angkatan.
        </p>
      </div>

      <div class="border-l-4 border-teal-500 pl-4">
        <h3 class="text-lg font-semibold mb-1 mt-0">
          Bagikan Pencarian
        </h3>
        <p class="text-sm my-0">
          Tombol <strong>Bagikan</strong> membuat tautan yang membuka pencarian yang sama,
          lengkap dengan filter dan urutannya.
        </p>
      </div>
    </div>

    <div class="mt-8 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg border border-teal-200 dark:border-teal-800">
      <p class="text-sm my-0 text-teal-800 dark:text-teal-200">
        <strong class="text-inherit">Tips:</strong> Gabungkan nama dengan kode jurusan atau tahun
        untuk mempersempit hasil, misalnya <code class="help-code">budi IF18</code> atau
        <code class="help-code">budi 2018</code>.
      </p>
    </div>
  </article>
</template>

<style scoped>
.help-code {
  --at-apply: bg-gray-200 dark:bg-gray-700 px-1 rounded text-xs;
}
.help-code::before,
.help-code::after {
  content: none;
}
</style>
