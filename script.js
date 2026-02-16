// Google Apps Scriptのデプロイで発行されたURLをここに貼り付けてください
const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbw0gztwCWfKaL_-hdtF1ITQdGhnL-0oaknTAYr6EMm3VB_PZ_O96jNGG4G7eEBQrijT/exec'; // 例: 'https://script.google.com/macros/s/......./exec'

document.addEventListener('DOMContentLoaded', () => {
    // 1. 日付の自動化
    const dateInput = document.getElementById('inspectionDate');
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;

    updateNetworkStatus();

    // 3. 選択ボタン（ボタン形式）の設定 & 4. ガソリン残量の設定
    const inspectionItems = document.querySelectorAll('.inspection-item');

    inspectionItems.forEach(item => {
        const buttons = item.querySelectorAll('.btn-check');
        const hiddenInput = item.querySelector('input[type="hidden"]');

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                // Remove active class from all buttons in this group
                buttons.forEach(btn => btn.classList.remove('active'));

                // Add active class to clicked button
                button.classList.add('active');

                // Update hidden input value
                hiddenInput.value = button.dataset.value;
            });
        });
    });

    // Network Status Listeners
    window.addEventListener('online', () => {
        updateNetworkStatus();
        processQueue();
    });
    window.addEventListener('offline', updateNetworkStatus);

    // Form Submission
    const form = document.getElementById('inspectionForm');
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validation for hidden inputs
        let allValid = true;
        const hiddenInputs = form.querySelectorAll('input[type="hidden"][required]');

        hiddenInputs.forEach(input => {
            if (!input.value) {
                allValid = false;
                const parentItem = input.closest('.inspection-item');
                parentItem.style.backgroundColor = '#fff0f0';
                setTimeout(() => {
                    parentItem.style.backgroundColor = '';
                }, 2000);
            }
        });

        if (!allValid) {
            alert('未選択の項目があります。全ての項目を確認してください。');
            return;
        }

        // Collect Data
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
            // Mapping English keys to Japanese headers for Google Sheets
            const headerMap = {
                'inspectionDate': '点検日',
                'vehicleNo': '車両No',
                'inspector1': '点検者1',
                'inspector2': '点検者2',
                'inspector3': '点検者3',
                'brake': 'ブレーキ',
                'parkingBrake': '駐車ブレーキ',
                'engine': 'エンジン',
                'tires': 'タイヤ',
                'lights': '灯火類',
                'blinker': 'ウインカー',
                'lenses': 'レンズ類',
                'siren': 'サイレン・赤色灯',
                'cabinLights': '車内照明灯',
                'equipment': '資機材積載状態',
                'oxygenMask': '酸素マスク各種',
                'ecgSticker': '心電図シール',
                'oxygenPressure': '酸素ボンベ残圧',
                'gasoline': 'ガソリン残量',
                'remarks': '備考'
            };
            data[headerMap[key] || key] = value;
        });

        saveToQueue(data);
    });
});

function updateNetworkStatus() {
    const statusDiv = document.getElementById('networkStatus');
    if (navigator.onLine) {
        statusDiv.textContent = 'Online';
        statusDiv.className = 'status-indicator status-online';
    } else {
        statusDiv.textContent = 'Offline';
        statusDiv.className = 'status-indicator status-offline';
    }
}

function saveToQueue(data) {
    const queue = JSON.parse(localStorage.getItem('inspectionQueue') || '[]');
    queue.push({
        id: Date.now(),
        data: data,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem('inspectionQueue', JSON.stringify(queue));

    alert('保存しました！' + (navigator.onLine ? ' (送信中...)' : ' (オフライン保存)'));

    if (navigator.onLine) {
        processQueue();
    }
}

async function processQueue() {
    if (!navigator.onLine) return;

    // Check if URL is set
    if (!GAS_API_URL) {
        console.warn('Google Apps Script URL is not set.');
        return;
    }

    const queue = JSON.parse(localStorage.getItem('inspectionQueue') || '[]');
    if (queue.length === 0) return;

    const statusDiv = document.getElementById('networkStatus');
    statusDiv.textContent = 'Syncing...';
    statusDiv.className = 'status-indicator status-syncing';

    const newQueue = [];

    for (const item of queue) {
        try {
            const response = await fetch(GAS_API_URL, {
                method: 'POST',
                mode: 'no-cors', // Important for GAS Web App
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8'
                },
                body: JSON.stringify(item.data)
            });

            // With no-cors, we can't check response.ok, but if it doesn't throw, it likely went through.
            console.log('Sent item:', item.id);

        } catch (error) {
            console.error('Failed to send item:', item.id, error);
            newQueue.push(item); // Keep in queue on error
        }
    }

    localStorage.setItem('inspectionQueue', JSON.stringify(newQueue));
    updateNetworkStatus();

    if (newQueue.length === 0) {
        console.log('All items synced.');
    } else {
        console.log(newQueue.length + ' items remaining in queue.');
    }
}
