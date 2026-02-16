/*
 * Google Apps Script (GAS) Code for Ambulance Inspection App
 * 
 * Instructions:
 * 1. Create a new Google Sheet.
 * 2. Set the first row (Header) exactly as follows:
 *    A1: 点検日
 *    B1: 車両No
 *    C1: 点検者1
 *    D1: 点検者2
 *    D1: 点検者3
 *    E1: ブレーキ
 *    F1: 駐車ブレーキ
 *    G1: エンジン
 *    H1: タイヤ
 *    I1: 灯火類
 *    J1: ウインカー
 *    K1: レンズ類
 *    L1: サイレン・赤色灯
 *    M1: 車内照明灯
 *    N1: 資機材積載状態
 *    O1: 酸素マスク各種
 *    P1: 心電図シール
 *    Q1: 酸素ボンベ残圧
 *    R1: ガソリン残量
 *    S1: 備考
 *    T1: 登録日時
 * 
 * 3. Go to "Extensions" > "Apps Script".
 * 4. Paste this code into "Code.gs".
 * 5. Click "Deploy" > "New deployment".
 * 6. Select type: "Web app".
 * 7. Description: "v1".
 * 8. Execute as: "Me" (your account).
 * 9. Who has access: "Anyone" (since the app runs on a different device/network).
 * 10. Copy the "Web App URL" and provide it to the app developer (or paste it in script.js).
 */

function doPost(e) {
    const lock = LockService.getScriptLock();
    lock.tryLock(10000);

    try {
        // ユーザー指定のスプレッドシートを開く
        const doc = SpreadsheetApp.openByUrl('https://docs.google.com/spreadsheets/d/1B68IOA32VS_79_KH5oBzdFlCj5dW3d3Omk5Q7acfapw/edit');
        // シートを取得（なければ作成）
        let sheet = doc.getSheetByName('救急車点検表');
        if (!sheet) {
            sheet = doc.insertSheet('救急車点検表');
            // 初回だけヘッダーを追加
            sheet.appendRow([
                '点検日', '車両No', '点検者1', '点検者2', '点検者3',
                'ブレーキ', '駐車ブレーキ', 'エンジン', 'タイヤ',
                '灯火類', 'ウインカー', 'レンズ類', 'サイレン・赤色灯',
                '車内照明灯', '資機材積載状態', '酸素マスク各種', '心電図シール', '酸素ボンベ残圧',
                'ガソリン残量', '備考', '登録日時'
            ]);
        }

        const data = JSON.parse(e.postData.contents);
        const headers = [
            '点検日', '車両No', '点検者1', '点検者2', '点検者3',
            'ブレーキ', '駐車ブレーキ', 'エンジン', 'タイヤ',
            '灯火類', 'ウインカー', 'レンズ類', 'サイレン・赤色灯',
            '車内照明灯', '資機材積載状態', '酸素マスク各種', '心電図シール', '酸素ボンベ残圧',
            'ガソリン残量', '備考'
        ];

        const newRow = headers.map(h => data[h] || '');
        newRow.push(new Date()); // 登録日時

        sheet.appendRow(newRow);

        return ContentService
            .createTextOutput(JSON.stringify({ 'result': 'success' }))
            .setMimeType(ContentService.MimeType.JSON);

    } catch (e) {
        return ContentService
            .createTextOutput(JSON.stringify({ 'result': 'error', 'error': e.toString() }))
            .setMimeType(ContentService.MimeType.JSON);
    } finally {
        lock.releaseLock();
    }
}
