// PANDUAN MENGHUBUNGKAN KE GOOGLE SHEETS & MEMBUAT TABEL OTOMATIS

// 1. Buka Google Sheets baru di https://sheets.google.com
// 2. Klik menu "Ekstensi" -> "Apps Script"
// 3. Hapus semua kode yang ada, lalu copy-paste FULL CODE di bawah ini:

function doGet(e) {
  return ContentService.createTextOutput("Koneksi Berhasil! Script siap menerima data survei UEQ.");
}

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = "Hasil_Survei_VR";
  var sheet = ss.getSheetByName(sheetName);
  
  // Jika sheet belum ada, buat baru otomatis
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  try {
    // Parse data dari React App
    var data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }
    
    // Setup Header & Format Tabel jika sheet masih kosong
    if (sheet.getLastRow() === 0) {
      var headers = ["Tanggal", "Nama", "Alamat/Asal", "Fakultas/Instansi"];
      for (var i = 1; i <= 26; i++) {
        headers.push("Q" + i);
      }
      
      // Masukkan header ke baris pertama
      sheet.appendRow(headers);
      
      // Format Header (Warna Biru, Teks Putih, Bold, Tengah)
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight("bold")
                 .setBackground("#1a73e8") 
                 .setFontColor("#ffffff")
                 .setHorizontalAlignment("center");
                 
      // Bekukan baris pertama agar tetap terlihat saat di-scroll ke bawah
      sheet.setFrozenRows(1);
      
      // Auto-resize kolom identitas agar pas dengan teks
      sheet.autoResizeColumns(1, 4);
      
      // Set lebar kolom Q1-Q26 agar seragam dan rapi
      for (var col = 5; col <= headers.length; col++) {
        sheet.setColumnWidth(col, 50);
      }
    }

    // Susun baris data responden
    var rowData = [
      data.tanggal || new Date().toLocaleString("id-ID"),
      data.nama || "Anonim",
      data.asal || "-",
      data.fakultas || "-"
    ];
    
    // Ekstrak jawaban Q1-Q26 dengan sangat aman (mendukung format array angka maupun array object)
    for (var j = 0; j < 26; j++) {
      var val = "-";
      if (data.survey && data.survey[j] !== undefined) {
        var item = data.survey[j];
        // Jika formatnya object {id: 'q1', value: 4}
        if (typeof item === 'object' && item !== null && item.value !== undefined) {
          val = item.value;
        } 
        // Jika formatnya langsung angka 4
        else {
          val = item;
        }
      }
      rowData.push(val);
    }
    
    // Tambahkan data ke baris baru
    sheet.appendRow(rowData);
    
    // Beri border (garis tabel) pada baris yang baru ditambahkan agar rapi
    var lastRow = sheet.getLastRow();
    var newRowRange = sheet.getRange(lastRow, 1, 1, rowData.length);
    newRowRange.setBorder(true, true, true, true, true, true, "#cccccc", SpreadsheetApp.BorderStyle.SOLID);
    
    // Pusatkan teks khusus untuk kolom jawaban Q1-Q26
    sheet.getRange(lastRow, 5, 1, 26).setHorizontalAlignment("center");
    
    return ContentService.createTextOutput(JSON.stringify({ "status": "success", "message": "Data berhasil disimpan" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ "status": "error", "message": err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// =================================================================================
// SANGAT PENTING: CARA MENYIMPAN AGAR KODE BARU BERFUNGSI
// =================================================================================
// 4. Klik tombol "Simpan" (ikon disket)
// 5. Klik tombol "Terapkan" (Deploy) di pojok kanan atas -> pilih "Kelola deployment" (Manage deployments)
// 6. Klik ikon pensil (Edit) di sebelah kanan
// 7. Pada bagian "Versi" (Version), WAJIB pilih "Versi baru" (New version)
// 8. Klik "Terapkan" (Deploy)
// 9. Selesai! (Tidak perlu ganti URL di React App jika menggunakan cara ini)
