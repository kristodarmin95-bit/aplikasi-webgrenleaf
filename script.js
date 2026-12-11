/* GreenLeaf - JavaScript untuk semua halaman */
(function () {
    "use strict";

    /* ---------- DATA ---------- */
    var PRODUCTS = [
        { id: 1, nama: "Melati", img: "melati.jpeg", kategori: "Bunga", deskripsi: "Bunga putih harum yang cocok untuk teras dan taman depan." },
        { id: 2, nama: "Mawar", img: "mawar.jpeg", kategori: "Bunga", deskripsi: "Bunga klasik dengan warna menarik untuk mempercantik halaman." },
        { id: 3, nama: "Kaktus", img: "kaktusboneka.jpeg", kategori: "Kaktus", deskripsi: "Tanaman tahan kering yang gampang dirawat, cocok untuk pemula." },
        { id: 4, nama: "Mawar Putih", img: "mawarputih.jpeg", kategori: "Bunga", deskripsi: "Mawar putih yang elegan untuk suasana tenang dan bersih." },
        { id: 5, nama: "Kaktus Hias", img: "kembang.jpeg", kategori: "Kaktus", deskripsi: "Kaktus dengan bentuk unik untuk dekorasi meja atau jendela." },
        { id: 6, nama: "Tanaman Mini", img: "mawarpelangi.jpeg", kategori: "Mini", deskripsi: "Tanaman berukuran kecil yang pas untuk meja kerja." }
    ];

    var CARE = [
        { nama: "Melati", air: 2, info: "Butuh sinar matahari langsung 4-6 jam per hari. Siram saat permukaan tanah mulai kering." },
        { nama: "Mawar", air: 2, info: "Suka sinar matahari pagi. Siram di pangkal batang dan pangkas bunga layu agar tumbuh bunga baru." },
        { nama: "Kaktus", air: 10, info: "Cukup disiram 1-2 minggu sekali. Gunakan media tanam berpasir agar air tidak menggenang." },
        { nama: "Mawar Putih", air: 2, info: "Letakkan di tempat terang dengan sirkulasi udara baik. Beri pupuk tiap 2-3 minggu." },
        { nama: "Kaktus Hias", air: 10, info: "Taruh di dekat jendela yang terang. Kurangi penyiraman saat musim hujan." },
        { nama: "Tanaman Mini", air: 4, info: "Letakkan di tempat terang tanpa matahari terik. Siram sedikit demi sedikit." }
    ];

    var FAQ = [
        { q: "Apakah semua tanaman mudah dirawat?", a: "Ya. Kami memilih tanaman yang cocok untuk pemula, termasuk kaktus yang jarang perlu disiram." },
        { q: "Bagaimana cara bertanya tentang tanaman?", a: "Lihat koleksi di halaman Produk, lalu kirim pertanyaanmu lewat halaman Kontak." },
        { q: "Apakah ada panduan merawat?", a: "Ada. Buka halaman Perawatan untuk panduan tiap tanaman dan pengingat penyiraman." }
    ];

    /* ---------- UTIL ---------- */
    function $(sel, root) { return (root || document).querySelector(sel); }
    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
    function byId(id) { return document.getElementById(id); }

    /* ---------- KARTU PRODUK ---------- */
    function cardHTML(p) {
        return '<article class="product-card">' +
            '<img src="' + p.img + '" alt="' + p.nama + '">' +
            '<div class="product-info"><span class="category">' + p.kategori + '</span>' +
            '<h3>' + p.nama + '</h3>' +
            '<p>' + p.deskripsi + '</p>' +
            '<a class="more-link" href="kontak.html?tanaman=' + encodeURIComponent(p.nama) + '">Tanya tanaman ini</a></div></article>';
    }

    /* ---------- NAVBAR: tandai halaman aktif ---------- */
    function markActiveNav() {
        var file = location.pathname.split("/").pop() || "index.html";
        $all("nav a").forEach(function (a) {
            if (a.getAttribute("href") === file) { a.classList.add("active"); }
        });
    }

    /* ---------- TOMBOL KE ATAS ---------- */
    function initToTop() {
        var btn = byId("toTop");
        window.addEventListener("scroll", function () {
            btn.classList.toggle("show", window.scrollY > 300);
        });
        btn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    }

    /* ---------- AKORDEON ---------- */
    function initAccordion(el, items, titleKey, bodyKey) {
        el.innerHTML = items.map(function (it, i) {
            return '<div class="acc-item">' +
                '<button class="acc-head" aria-expanded="false" aria-controls="acc-' + el.id + i + '">' + it[titleKey] + '<span>+</span></button>' +
                '<div class="acc-body" id="acc-' + el.id + i + '"><p>' + it[bodyKey] + '</p></div></div>';
        }).join("");
        el.addEventListener("click", function (e) {
            var head = e.target.closest(".acc-head");
            if (!head) { return; }
            var open = head.getAttribute("aria-expanded") === "true";
            $all(".acc-head", el).forEach(function (h) {
                h.setAttribute("aria-expanded", "false");
                h.nextElementSibling.style.maxHeight = null;
                h.lastChild.textContent = "+";
            });
            if (!open) {
                head.setAttribute("aria-expanded", "true");
                head.nextElementSibling.style.maxHeight = head.nextElementSibling.scrollHeight + "px";
                head.lastChild.textContent = "−";
            }
        });
    }

    /* ---------- HALAMAN: BERANDA ---------- */
    function initHome() {
        byId("featuredGrid").innerHTML = PRODUCTS.slice(0, 3).map(cardHTML).join("");

        var words = ["Tanaman Hias", "Bunga Segar", "Kaktus Lucu", "Taman Mini"];
        var i = 0;
        var el = byId("rotatingWord");
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce) {
            setInterval(function () {
                i = (i + 1) % words.length;
                el.classList.add("swap");
                setTimeout(function () { el.textContent = words[i]; el.classList.remove("swap"); }, 250);
            }, 2600);
        }
    }

    /* ---------- HALAMAN: PRODUK ---------- */
    function initProduk() {
        var grid = byId("productGrid");
        var state = { q: "", filter: "semua", sort: "default" };

        function render() {
            var list = PRODUCTS.filter(function (p) {
                var okCat = state.filter === "semua" || p.kategori === state.filter;
                var okQ = p.nama.toLowerCase().indexOf(state.q) !== -1;
                return okCat && okQ;
            });
            if (state.sort === "az") { list.sort(function (a, b) { return a.nama.localeCompare(b.nama); }); }
            if (state.sort === "za") { list.sort(function (a, b) { return b.nama.localeCompare(a.nama); }); }
            grid.innerHTML = list.map(cardHTML).join("");
            byId("emptyMsg").hidden = list.length > 0;
            byId("resultInfo").textContent = "Menampilkan " + list.length + " dari " + PRODUCTS.length + " tanaman";
        }

        byId("searchInput").addEventListener("input", function (e) {
            state.q = e.target.value.trim().toLowerCase();
            render();
        });
        byId("filters").addEventListener("click", function (e) {
            var chip = e.target.closest(".chip");
            if (!chip) { return; }
            $all(".chip", byId("filters")).forEach(function (c) { c.classList.remove("active"); });
            chip.classList.add("active");
            state.filter = chip.dataset.filter;
            render();
        });
        byId("sortSelect").addEventListener("change", function (e) {
            state.sort = e.target.value;
            render();
        });
        render();
    }

    /* ---------- HALAMAN: PERAWATAN ---------- */
    function initPerawatan() {
        initAccordion(byId("accordion"), CARE, "nama", "info");

        var sel = byId("plantSelect");
        sel.innerHTML = CARE.map(function (c, i) {
            return '<option value="' + i + '">' + c.nama + ' (setiap ' + c.air + ' hari)</option>';
        }).join("");

        var d = new Date();
        byId("lastWatered").value = d.getFullYear() + "-" +
            String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

        byId("calcWater").addEventListener("click", function () {
            var val = byId("lastWatered").value;
            var out = byId("waterResult");
            if (!val) { out.textContent = "Pilih tanggal terakhir menyiram dulu."; out.className = "form-result err"; return; }
            var plant = CARE[parseInt(sel.value, 10)];
            var next = new Date(val + "T00:00:00");
            next.setDate(next.getDate() + plant.air);
            var today = new Date(); today.setHours(0, 0, 0, 0);
            var diff = Math.round((next - today) / 86400000);
            var tgl = next.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
            var note = diff > 0 ? "Sekitar " + diff + " hari lagi." : diff === 0 ? "Hari ini waktunya menyiram!" : "Sudah terlambat " + Math.abs(diff) + " hari. Segera siram.";
            out.className = "form-result ok";
            out.textContent = plant.nama + " perlu disiram pada " + tgl + ". " + note;
        });
    }

    /* ---------- HALAMAN: VIDEO ---------- */
    function initVideo() {
        var v = byId("gvideo");
        var pp = byId("playPause");
        var status = byId("videoStatus");

        function sync() { pp.textContent = v.paused ? "▶ Putar" : "⏸ Jeda"; }
        pp.addEventListener("click", function () { if (v.paused) { v.play(); } else { v.pause(); } });
        v.addEventListener("play", sync);
        v.addEventListener("pause", sync);
        v.addEventListener("ended", function () { sync(); status.textContent = "Video selesai."; });
        v.addEventListener("loadedmetadata", function () {
            var m = Math.floor(v.duration / 60), s = Math.round(v.duration % 60);
            status.textContent = "Durasi video: " + m + " menit " + s + " detik.";
        });

        byId("speedBtns").addEventListener("click", function (e) {
            var chip = e.target.closest(".chip");
            if (!chip) { return; }
            $all(".chip", byId("speedBtns")).forEach(function (c) { c.classList.remove("active"); });
            chip.classList.add("active");
            v.playbackRate = parseFloat(chip.dataset.speed);
        });
        byId("loopToggle").addEventListener("change", function (e) { v.loop = e.target.checked; });
    }

    /* ---------- HALAMAN: AUDIO ---------- */
    function initAudio() {
        var a = byId("gaudio");
        var play = byId("audioPlay");
        var seek = byId("seekBar");
        var status = byId("audioStatus");

        function fmt(t) {
            if (!isFinite(t)) { return "0:00"; }
            var m = Math.floor(t / 60), s = Math.floor(t % 60);
            return m + ":" + (s < 10 ? "0" : "") + s;
        }
        function sync() { play.textContent = a.paused ? "▶ Putar" : "⏸ Jeda"; }

        a.addEventListener("loadedmetadata", function () { byId("durTime").textContent = fmt(a.duration); });
        a.addEventListener("timeupdate", function () {
            if (a.duration) { seek.value = (a.currentTime / a.duration) * 100; }
            byId("curTime").textContent = fmt(a.currentTime);
        });
        a.addEventListener("play", function () { sync(); status.textContent = "Sedang diputar..."; });
        a.addEventListener("pause", function () { sync(); if (!a.ended) { status.textContent = "Dijeda."; } });
        a.addEventListener("ended", function () { sync(); status.textContent = "Audio selesai."; });
        a.addEventListener("error", function () { status.textContent = "Audio gagal dimuat."; });

        play.addEventListener("click", function () { if (a.paused) { a.play(); } else { a.pause(); } });
        seek.addEventListener("input", function () { if (a.duration) { a.currentTime = (seek.value / 100) * a.duration; } });
        byId("back5").addEventListener("click", function () { a.currentTime = Math.max(0, a.currentTime - 5); });
        byId("fwd5").addEventListener("click", function () { a.currentTime = Math.min(a.duration || 0, a.currentTime + 5); });
        byId("volBar").addEventListener("input", function (e) { a.volume = parseFloat(e.target.value); });
        byId("audioLoop").addEventListener("change", function (e) { a.loop = e.target.checked; });
    }

    /* ---------- HALAMAN: TENTANG ---------- */
    function initTentang() {
        initAccordion(byId("faq"), FAQ, "q", "a");

        var nums = $all(".stat-num");
        function run(el) {
            var target = parseInt(el.dataset.target, 10);
            var suffix = el.dataset.suffix || "";
            var cur = 0;
            var step = Math.max(1, Math.round(target / 40));
            var t = setInterval(function () {
                cur = Math.min(target, cur + step);
                el.textContent = cur + suffix;
                if (cur >= target) { clearInterval(t); }
            }, 30);
        }
        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
                });
            }, { threshold: 0.5 });
            nums.forEach(function (n) { io.observe(n); });
        } else {
            nums.forEach(run);
        }
    }

    /* ---------- HALAMAN: KONTAK ---------- */
    function initKontak() {
        var sel = byId("tanaman");
        sel.innerHTML = '<option value="">Belum memilih</option>' +
            PRODUCTS.map(function (p) { return '<option>' + p.nama + '</option>'; }).join("");

        var pesan = byId("pesan");
        pesan.addEventListener("input", function () { byId("charCount").textContent = pesan.value.length; });

        // Pilih tanaman otomatis dari tautan "Tanya tanaman ini"
        var param = new URLSearchParams(location.search).get("tanaman");
        if (param) {
            sel.value = param;
            pesan.value = "Halo GreenLeaf, saya ingin bertanya tentang " + param + ".";
            byId("charCount").textContent = pesan.value.length;
        }

        byId("contactForm").addEventListener("submit", function (e) {
            e.preventDefault();
            var ok = true;
            var nama = byId("nama").value.trim();
            var email = byId("email").value.trim();
            var msg = pesan.value.trim();

            byId("errNama").textContent = "";
            byId("errEmail").textContent = "";
            byId("errPesan").textContent = "";

            if (nama.length < 3) { byId("errNama").textContent = "Nama minimal 3 karakter."; ok = false; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { byId("errEmail").textContent = "Format email belum benar."; ok = false; }
            if (msg.length < 10) { byId("errPesan").textContent = "Pesan minimal 10 karakter."; ok = false; }

            var out = byId("formResult");
            if (!ok) { out.className = "form-result err"; out.textContent = "Periksa kembali isian yang bertanda merah."; return; }

            out.className = "form-result ok";
            out.textContent = "Terima kasih, " + nama + "! Pesanmu sudah kami terima.";
            e.target.reset();
            byId("charCount").textContent = "0";
        });
    }

    /* ---------- INIT ---------- */
    document.addEventListener("DOMContentLoaded", function () {
        byId("year").textContent = new Date().getFullYear();
        markActiveNav();
        initToTop();

        var cls = document.body.className;
        if (cls.indexOf("page-home") !== -1) { initHome(); }
        if (cls.indexOf("page-produk") !== -1) { initProduk(); }
        if (cls.indexOf("page-perawatan") !== -1) { initPerawatan(); }
        if (cls.indexOf("page-video") !== -1) { initVideo(); }
        if (cls.indexOf("page-audio") !== -1) { initAudio(); }
        if (cls.indexOf("page-tentang") !== -1) { initTentang(); }
        if (cls.indexOf("page-kontak") !== -1) { initKontak(); }
    });
})();
