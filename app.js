/* -------------------------------------------------------------
 * Oshi-Schedule AI - Custom Logic (Vanilla JS)
 * ------------------------------------------------------------- */

// グローバル状態
let currentYear = 2026;
let currentMonth = 5; // JavaScriptの月は0-11（5は6月）
let activeTab = 'calendar';
let selectedOshiFilter = null; // 特定の推しでフィルタリングする場合
let selectedCategoryFilter = 'all'; // カテゴリーフィルター (v2)

// 初期イベントデータ（完全に架空のダミーデータ）
let events = [
    {
        id: 1,
        oshi: 'idol-a',
        title: 'アイドルA 結成3周年記念生特番',
        date: '2026-06-05',
        time: '20:00',
        type: 'stream',
        memo: 'YouTube公式チャンネルにて配信！重大発表ありとのこと。',
        links: [{ label: '📺 YouTubeで配信を見る (配信リンク)', url: 'https://youtube.com/example-idol-a', type: 'stream' }]
    },
    {
        id: 2,
        oshi: 'vtuber-b',
        title: 'VTuber B 週刊深夜雑談生放送',
        date: '2026-06-10',
        time: '23:00',
        type: 'stream',
        memo: 'いつものまったり雑談。お便りテーマ「最近ハマっていること」',
        links: [{ label: '📺 配信部屋はこちら (配信リンク)', url: 'https://youtube.com/example-vtuber-b', type: 'stream' }]
    },
    {
        id: 3,
        oshi: 'group-x',
        title: 'グループX ドームツアーFC最速先行受付締切',
        date: '2026-06-12',
        time: '23:59',
        type: 'ticket',
        memo: 'チケット争奪戦予想。申込忘れ厳禁！',
        links: [{ label: '🎟️ チケット購入サイトへ (購入リンク)', url: 'https://example.com/ticket-group-x', type: 'ticket' }]
    },
    {
        id: 4,
        oshi: 'idol-a',
        title: 'アイドルA 地上波音楽特番「ミュージックワールド」生出演',
        date: '2026-06-15',
        time: '19:00',
        type: 'media',
        memo: '新曲を地上波初披露！録画予約必須。',
        links: [{ label: '🔗 音楽番組公式サイトへ', url: 'https://example.com/musicworld-tv', type: 'generic' }]
    },
    {
        id: 5,
        oshi: 'group-x',
        title: 'グループX 夏の野外フェス「サマーソニック」出演',
        date: '2026-06-20',
        time: '15:00',
        type: 'live',
        memo: 'メインステージ出演予定。グッズ販売は11:00〜',
        links: [{ label: '🎟️ フェス公式サイトでチケット購入 (購入リンク)', url: 'https://example.com/summersonic', type: 'ticket' }]
    },
    {
        id: 6,
        oshi: 'vtuber-b',
        title: 'VTuber B チャンネル登録者50万人記念バーチャルライブ',
        date: '2026-06-25',
        time: '20:00',
        type: 'stream',
        memo: '全編無料 of 3Dライブ配信！オリジナル曲の発表あり。',
        links: [{ label: '📺 ライブ配信を見る (配信リンク)', url: 'https://youtube.com/example-vtuber-b-live', type: 'stream' }]
    },
    {
        id: 7,
        oshi: 'idol-a',
        title: 'アイドルA ファンミーティング二次募集締切',
        date: '2026-06-30',
        time: '23:59',
        type: 'ticket',
        memo: '東京・大阪会場の一般抽選受付最終日。',
        links: [{ label: '🎟️ 受付対象サイトはこちら (購入リンク)', url: 'https://example.com/idol-a-fanmeeting', type: 'ticket' }]
    }
];

// サンプルテキスト用のデータ (AI自動抽出シミュレータで使用)
const sampleTexts = {
    1: `【アイドルA 特番告知】
大変お待たせしました！
来月の 2026年6月13日(土) の 19:00 より、YouTube公式チャンネルにて『結成3周年特別生放送』を配信決定！
ここで超重大発表もございます…！ぜひ予定を空けてリアタイしてくださいね！
配信URL: https://example.com/idol-a-3rd
#アイドルA #重大発表`,

    2: `【VTuber B 配信告知】
おつみく〜！今週の配信スケジュールです！
2026年6月8日(月) の 22:00 から、いつものまったり雑談配信を行います！
今回のテーマは「最近買ってよかったもの」です。みんなのオススメもチャットで教えてね！
それでは配信部屋で待ってます！
#VTuberB #生放送`,

    3: `【グループX チケット受付】
本日受付スタート！
『グループX サマーツアー 2026』のオフィシャルHP先行チケット予約受付期間は、
2026年6月1日(月) 12:00 〜 2026年6月11日(木) 23:59 までとなっております！
これが一般発売前のラストチャンス！お忘れなく！
詳細: https://example.com/group-x-tour`
};

// -------------------------------------------------------------
// 初期化処理
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    // カレンダーの初期表示 (2026年6月を表示)
    renderCalendar(currentYear, currentMonth);
    renderUpcomingEvents();
    
    // 推しタグのクリックイベント登録 (フィルタリング機能)
    const oshiTags = document.querySelectorAll('.oshi-tag');
    oshiTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const oshiId = tag.getAttribute('data-oshi');
            if (selectedOshiFilter === oshiId) {
                // 既に選択されていればフィルタ解除
                selectedOshiFilter = null;
                tag.classList.remove('selected-active');
                tag.style.background = 'rgba(255, 255, 255, 0.02)';
                tag.style.borderColor = 'transparent';
                showToast('✨ フィルター解除', 'すべての推しの予定を表示しています。', 'success');
            } else {
                // フィルター適用
                oshiTags.forEach(t => {
                    t.classList.remove('selected-active');
                    t.style.background = 'rgba(255, 255, 255, 0.02)';
                    t.style.borderColor = 'transparent';
                });
                selectedOshiFilter = oshiId;
                tag.classList.add('selected-active');
                tag.style.background = 'rgba(255, 255, 255, 0.08)';
                tag.style.borderColor = 'var(--color-primary)';
                
                const oshiName = oshiId === 'idol-a' ? 'アイドルA' : oshiId === 'vtuber-b' ? 'VTuber B' : 'グループX';
                showToast('🔍 フィルター適用', `${oshiName}の予定のみを表示しています。`, 'success');
            }
            renderCalendar(currentYear, currentMonth);
            renderUpcomingEvents();
        });
    });

    // 今日の日付をセット
    const today = new Date();
    document.getElementById('modal-date').value = today.toISOString().split('T')[0];

    // 外部連携のトグルの初期状態同期 (v4)
    ['line', 'discord', 'google'].forEach(service => {
        const btn = document.getElementById(`btn-int-${service}`);
        const toggle = document.getElementById(`toggle-auto-${service}`);
        if (btn && toggle) {
            const isConnected = btn.classList.contains('connected');
            toggle.checked = isConnected;
            toggle.disabled = !isConnected;
        }
    });
});

// -------------------------------------------------------------
// タブ切り替え制御
// -------------------------------------------------------------
function switchTab(tabId) {
    activeTab = tabId;
    
    // 全てのタブパネルとボタンのactiveクラスを削除
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    
    // 指定されたタブとボタンにactiveクラスを追加
    document.getElementById(`tab-${tabId}`).classList.add('active');
    document.getElementById(`btn-tab-${tabId}`).classList.add('active');
    
    // ヘッダーのテキストを動的に切り替え
    const titleEl = document.getElementById('view-title');
    const subtitleEl = document.getElementById('view-subtitle');
    
    if (tabId === 'calendar') {
        titleEl.textContent = '📅 イベントカレンダー';
        subtitleEl.textContent = '推しの予定を網羅したあなただけのスケジュール表';
    } else if (tabId === 'ai') {
        titleEl.textContent = '✨ AI自動抽出シミュレータ';
        subtitleEl.textContent = 'SNS告知やWebサイトのテキストからカレンダー予定を自動作成';
    } else if (tabId === 'settings') {
        titleEl.textContent = '⚙️ 通知・連携設定';
        subtitleEl.textContent = 'チケット締切や生配信前など、見逃さないための最適な通知設定';
    }
}

// -------------------------------------------------------------
// カレンダー描画ロジック
// -------------------------------------------------------------
function renderCalendar(year, month) {
    const calendarDays = document.getElementById('calendar-days');
    calendarDays.innerHTML = '';
    
    // 月と年のテキスト表示更新
    document.getElementById('current-month-year').textContent = `${year}年 ${month + 1}月`;
    
    // 月の最初の日と最後の日を取得
    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDay = new Date(year, month + 1, 0).getDate();
    const prevLastDay = new Date(year, month, 0).getDate();
    const nextDays = 42 - (firstDayIndex + lastDay); // グリッド全体の調整 (6行×7列=42マス)

    // 今日の日付を取得 (比較用)
    const today = new Date();
    const isCurrentMonthYear = today.getFullYear() === year && today.getMonth() === month;

    // 1. 前月の末尾の日付を描画
    for (let i = firstDayIndex; i > 0; i--) {
        const day = prevLastDay - i + 1;
        const cell = createDayCell(day, true, year, month - 1);
        calendarDays.appendChild(cell);
    }
    
    // 2. 当月の日付を描画
    for (let i = 1; i <= lastDay; i++) {
        const isToday = isCurrentMonthYear && today.getDate() === i;
        const cell = createDayCell(i, false, year, month, isToday);
        calendarDays.appendChild(cell);
    }
    
    // 3. 翌月の先頭の日付を描画
    for (let i = 1; i <= nextDays; i++) {
        const cell = createDayCell(i, true, year, month + 1);
        calendarDays.appendChild(cell);
    }
}

// 日付セル要素の作成
function createDayCell(dayNum, isOtherMonth, year, month, isToday = false) {
    const cell = document.createElement('div');
    cell.classList.add('day-cell');
    if (isOtherMonth) cell.classList.add('other-month');
    if (isToday) cell.classList.add('today');
    
    const numSpan = document.createElement('span');
    numSpan.classList.add('day-number');
    numSpan.textContent = dayNum;
    cell.appendChild(numSpan);
    
    // この日付に対応する予定があるか検索
    // JavascriptのDateは月跨ぎを自動調整してくれるのでそれを利用
    const targetDate = new Date(year, month, dayNum);
    const dateString = formatDateString(targetDate);
    
    const indicatorsWrapper = document.createElement('div');
    indicatorsWrapper.classList.add('event-indicators');
    
    // フィルターがかかっている場合はその推しのみ、そうでなければすべてのイベント
    const dayEvents = events.filter(e => {
        const isMatchDate = e.date === dateString;
        const isMatchOshi = !selectedOshiFilter || e.oshi === selectedOshiFilter;
        const isMatchCategory = selectedCategoryFilter === 'all' || e.type === selectedCategoryFilter;
        return isMatchDate && isMatchOshi && isMatchCategory;
    });
    
    dayEvents.forEach(e => {
        const indicator = document.createElement('div');
        indicator.classList.add('event-indicator', `event-${e.type}`);
        indicator.textContent = `${e.time ? e.time + ' ' : ''}${e.title}`;
        indicator.title = `${e.title}\n時間: ${e.time || '未定'}\n詳細: ${e.memo || 'なし'}`;
        
        // クリックで詳細モーダルを表示 (v3)
        indicator.addEventListener('click', (event) => {
            event.stopPropagation();
            openDetailModal(e.id);
        });
        
        indicatorsWrapper.appendChild(indicator);
    });
    
    cell.appendChild(indicatorsWrapper);
    
    // セル自体をクリックしたときの手動追加モーダル起動
    cell.addEventListener('click', () => {
        openAddModal(dateString);
    });
    
    return cell;
}

// カテゴリーフィルターの制御 (v2)
function filterCategory(category) {
    selectedCategoryFilter = category;
    
    // 全てのフィルターボタンのactiveクラスを解除
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    
    // 選択されたボタンをactiveにする
    let btnId = 'btn-filter-all';
    if (category === 'live') btnId = 'btn-filter-live';
    else if (category === 'stream') btnId = 'btn-filter-stream';
    else if (category === 'ticket') btnId = 'btn-filter-ticket';
    
    const targetBtn = document.getElementById(btnId);
    if (targetBtn) targetBtn.classList.add('active');
    
    // カレンダー再描画
    renderCalendar(currentYear, currentMonth);
    
    // トーストでお知らせ
    const catName = category === 'all' ? 'すべて' : category === 'live' ? 'ライブ・イベント' : category === 'stream' ? '生配信' : 'チケット・締切';
    showToast('🔍 フィルター適用', `カテゴリー「${catName}」の予定を表示しています。`, 'success');
}

// 月の切り替え
function changeMonth(direction) {
    currentMonth += direction;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear -= 1;
    } else if (currentMonth > 11) {
        currentMonth = 0;
        currentYear += 1;
    }
    renderCalendar(currentYear, currentMonth);
}

// 日付フォーマット変換 (YYYY-MM-DD)
function formatDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// -------------------------------------------------------------
// 直近の予定タイムライン描画
// -------------------------------------------------------------
function renderUpcomingEvents() {
    const listEl = document.getElementById('upcoming-events-list');
    listEl.innerHTML = '';
    
    // 本日以降のイベントをフィルタ＆ソート
    const todayStr = '2026-06-01'; // プロトタイプ上の本日基準日を2026年6月1日と仮定
    
    let upcoming = events.filter(e => {
        const isAfterToday = e.date >= todayStr;
        const isMatchOshi = !selectedOshiFilter || e.oshi === selectedOshiFilter;
        return isAfterToday && isMatchOshi;
    });
    
    upcoming.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
    
    // 最大5件表示
    const displayEvents = upcoming.slice(0, 5);
    
    if (displayEvents.length === 0) {
        listEl.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding: 2rem 0; font-size: 0.85rem;">
                表示する直近の予定はありません。
            </div>
        `;
        return;
    }
    
    displayEvents.forEach(e => {
        const item = document.createElement('div');
        item.classList.add('timeline-item');
        
        // 各種パラメータ取得
        const oshiName = e.oshi === 'idol-a' ? 'アイドルA' : e.oshi === 'vtuber-b' ? 'VTuber B' : 'グループX';
        const typeName = e.type === 'live' ? 'イベント' : e.type === 'stream' ? '生配信' : e.type === 'ticket' ? '締切' : 'メディア';
        
        // 日付をパースして表示用にする
        const dateObj = new Date(e.date);
        const dateFormatted = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
        
        // チケット締め切り等の警告表示判定（基準日: 2026-06-01）
        let alertHtml = '';
        if (e.type === 'ticket') {
            const diffDays = Math.ceil((new Date(e.date) - new Date(todayStr)) / (1000 * 60 * 60 * 24));
            if (diffDays >= 0 && diffDays <= 3) {
                alertHtml = `<span class="timeline-alert"><i class="fa-solid fa-triangle-exclamation"></i> あと ${diffDays} 日！</span>`;
            }
        }
        
        item.innerHTML = `
            <div class="timeline-meta">
                <span class="timeline-oshi">
                    <span class="dot" style="background: var(--color-${e.oshi}); box-shadow: 0 0 6px var(--color-${e.oshi})"></span>
                    ${oshiName}
                </span>
                <span class="timeline-date">${dateFormatted} ${e.time || ''}</span>
            </div>
            <div class="timeline-title">${e.title}</div>
            <div class="timeline-footer">
                <span class="timeline-type-badge event-${e.type}">${typeName}</span>
                ${alertHtml}
            </div>
        `;
        
        // クリックイベントで詳細モーダルを表示 (v3)
        item.addEventListener('click', () => {
            openDetailModal(e.id);
        });
        
        listEl.appendChild(item);
    });
}

// -------------------------------------------------------------
// AI自動抽出シミュレータ ロジック
// -------------------------------------------------------------
function loadSampleText(id) {
    const text = sampleTexts[id];
    if (text) {
        document.getElementById('ai-input-text').value = text;
        showToast('📋 サンプル読込完了', 'テキストエリアに告知文を読み込みました。そのまま解析ボタンを押してください！', 'success');
    }
}

function runAIExtractor() {
    const text = document.getElementById('ai-input-text').value.trim();
    if (!text) {
        showToast('⚠️ 入力エラー', '解析するテキストが空欄です。サンプルを押すか、テキストを貼り付けてください。', 'ticket');
        return;
    }
    
    // 解析中のようなエフェクトを演出（0.8秒遅延）
    const btn = document.getElementById('btn-extract-ai');
    const originalHtml = btn.innerHTML;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>AIが文脈を解析中...</span>`;
    btn.disabled = true;
    
    setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.disabled = false;
        
        // 簡易テキスト解析モック（実務用デモ）
        let detectedOshi = 'idol-a';
        let detectedTitle = '推しの新規イベント';
        let detectedDate = '2026-06-13';
        let detectedTime = '19:00';
        let detectedType = 'stream';
        let detectedMemo = 'AIにより抽出されたメモ';
        
        if (text.includes('アイドルA')) {
            detectedOshi = 'idol-a';
            detectedTitle = 'アイドルA 結成3周年特別生放送';
            detectedDate = '2026-06-13';
            detectedTime = '19:00';
            detectedType = 'stream';
            detectedMemo = 'YouTube公式チャンネルにて配信！超重大発表あり！';
        } else if (text.includes('VTuber B')) {
            detectedOshi = 'vtuber-b';
            detectedTitle = 'VTuber B 週刊まったり雑談配信';
            detectedDate = '2026-06-08';
            detectedTime = '22:00';
            detectedType = 'stream';
            detectedMemo = 'テーマ「最近買ってよかったもの」';
        } else if (text.includes('グループX')) {
            detectedOshi = 'group-x';
            detectedTitle = 'グループX サマーツアー2026 HP先行受付締切';
            detectedDate = '2026-06-11';
            detectedTime = '23:59';
            detectedType = 'ticket';
            detectedMemo = 'オフィシャルHP先行。一般発売前ラストチャンス！';
        }
        
        // UIにセット
        document.getElementById('ext-oshi').value = detectedOshi;
        document.getElementById('ext-title').value = detectedTitle;
        document.getElementById('ext-date').value = detectedDate;
        document.getElementById('ext-time').value = detectedTime;
        document.getElementById('ext-type').value = detectedType;
        document.getElementById('ext-memo').value = detectedMemo;
        
        // 表示切り替え
        document.getElementById('ai-placeholder').classList.add('hidden');
        document.getElementById('ai-result-content').classList.remove('hidden');
        
        showToast('✨ AI解析成功', 'テキストから予定情報を高い精度で自動抽出しました！確認して登録してください。', 'success');
    }, 800);
}

function resetExtractor() {
    document.getElementById('ai-input-text').value = '';
    document.getElementById('ai-placeholder').classList.remove('hidden');
    document.getElementById('ai-result-content').classList.add('hidden');
}

function confirmExtractedEvent() {
    // フォーム値を取得
    const oshi = document.getElementById('ext-oshi').value;
    const title = document.getElementById('ext-title').value.trim();
    const date = document.getElementById('ext-date').value;
    const time = document.getElementById('ext-time').value;
    const type = document.getElementById('ext-type').value;
    const memo = document.getElementById('ext-memo').value.trim();
    
    if (!title || !date) {
        showToast('⚠️ 登録エラー', 'イベントタイトルと日付は必須です。', 'ticket');
        return;
    }
    
    // リンクのダミーを自動追加 (v3)
    let dummyLinks = [];
    if (type === 'stream') {
        dummyLinks.push({ label: '📺 YouTube配信を見る (配信リンク)', url: 'https://youtube.com', type: 'stream' });
    } else if (type === 'ticket') {
        dummyLinks.push({ label: '🎟️ チケット購入サイトへ (購入リンク)', url: 'https://example.com/ticket', type: 'ticket' });
    }
    
    // イベント配列へ追加
    const newEvent = {
        id: events.length + 1,
        oshi,
        title,
        date,
        time,
        type,
        memo,
        links: dummyLinks
    };
    
    events.push(newEvent);
    
    // カレンダーとタイムラインの再描画
    renderCalendar(currentYear, currentMonth);
    renderUpcomingEvents();
    
    // リセット
    resetExtractor();
    
    // タブをカレンダーに戻す
    setTimeout(() => {
        switchTab('calendar');
        showToast('🎉 カレンダーに登録完了', `「${title}」をカレンダーに登録しました！`, 'success');
    }, 400);
}

// -------------------------------------------------------------
// 通知設定 ＆ 外部連携ロジック
// -------------------------------------------------------------
function saveSettings() {
    showToast('💾 設定保存完了', '通知タイミングと見逃し防止オプションを保存しました。', 'success');
}

function showNotificationDemo() {
    // 3秒後に推しの生配信直前通知をシミュレート
    showToast('🔔 テスト通知予約', '3秒後に見逃し防止通知のシミュレーションを行います...', 'success');
    
    setTimeout(() => {
        const streamActive = document.getElementById('cfg-stream-active').checked;
        if (!streamActive) {
            showToast('⚠️ 通知無効', '通知設定で「生配信」のトグルがOFFになっているため、通知されません。', 'ticket');
            return;
        }
        
        const streamTiming = document.getElementById('cfg-stream-noti').value;
        const timingText = streamTiming === '15m' ? '15分前' : streamTiming === '5m' ? '5分前' : 'まもなく開始';
        
        // プレミアムトースト表示
        showToast(
            `📢 【VTuber B】生配信 ${timingText}!`,
            `「VTuber B 週刊深夜雑談生放送」が開始されます！準備はいいですか？`,
            'stream'
        );
    }, 3000);
}

function toggleIntegration(service) {
    const btn = document.getElementById(`btn-int-${service}`);
    const toggle = document.getElementById(`toggle-auto-${service}`);
    
    if (btn.classList.contains('connected')) {
        // 解除の確認をとる
        btn.classList.remove('connected');
        btn.textContent = '連携する';
        if (toggle) {
            toggle.checked = false;
            toggle.disabled = true;
        }
        showToast('🔌 連携解除', `サービスとの同期を解除しました。`, 'ticket');
    } else {
        btn.classList.add('connected');
        btn.textContent = '連携中';
        if (toggle) {
            toggle.checked = true;
            toggle.disabled = false;
        }
        const serviceName = service === 'line' ? 'LINE Notify' : service === 'discord' ? 'Discord Webhook' : 'Googleカレンダー';
        showToast('🔗 連携成功', `${serviceName}とのアカウント連携が完了しました！`, 'success');
        
        // 連携成功時のリッチモーダルを起動 (v5)
        openIntegrationSuccessModal(service);
    }
}

// -------------------------------------------------------------
// 手動追加モーダル制御
// -------------------------------------------------------------
function openAddModal(dateStr = '') {
    const modal = document.getElementById('add-event-modal');
    modal.classList.remove('hidden');
    
    if (dateStr) {
        document.getElementById('modal-date').value = dateStr;
    }
}

function closeAddModal() {
    const modal = document.getElementById('add-event-modal');
    modal.classList.add('hidden');
    
    // 入力をクリア
    document.getElementById('modal-title').value = '';
    document.getElementById('modal-memo').value = '';
}

function saveNewEvent() {
    const oshi = document.getElementById('modal-oshi').value;
    const title = document.getElementById('modal-title').value.trim();
    const date = document.getElementById('modal-date').value;
    const time = document.getElementById('modal-time').value;
    const type = document.getElementById('modal-type').value;
    const memo = document.getElementById('modal-memo').value.trim();
    
    if (!title || !date) {
        showToast('⚠️ 入力エラー', 'イベントタイトルと日付は必須項目です。', 'ticket');
        return;
    }
    
    // リンクのダミーを自動追加 (v3)
    let dummyLinks = [];
    if (type === 'stream') {
        dummyLinks.push({ label: '📺 YouTube配信を見る (配信リンク)', url: 'https://youtube.com', type: 'stream' });
    } else if (type === 'ticket') {
        dummyLinks.push({ label: '🎟️ チケット購入サイトへ (購入リンク)', url: 'https://example.com/ticket', type: 'ticket' });
    }

    // イベントオブジェクト作成＆追加
    const newEvent = {
        id: events.length + 1,
        oshi,
        title,
        date,
        time,
        type,
        memo,
        links: dummyLinks
    };
    
    events.push(newEvent);
    
    // 再描画
    renderCalendar(currentYear, currentMonth);
    renderUpcomingEvents();
    
    closeAddModal();
    
    showToast('🎉 スケジュール追加完了', `「${title}」を手動で登録しました！`, 'success');
}

// -------------------------------------------------------------
// トースト通知（スマートリマインダー）の制御
// -------------------------------------------------------------
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toast-container');
    
    const toast = document.createElement('div');
    toast.classList.add('toast', `toast-${type}`);
    
    let iconClass = 'fa-circle-check';
    if (type === 'stream') iconClass = 'fa-circle-play';
    if (type === 'ticket') iconClass = 'fa-triangle-exclamation';
    if (type === 'media') iconClass = 'fa-tv';
    if (type === 'live') iconClass = 'fa-star';
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fa-solid ${iconClass}"></i>
        </div>
        <div class="toast-content">
            <span class="toast-title">${title}</span>
            <span class="toast-message">${message.replace(/\n/g, '<br>')}</span>
        </div>
    `;
    
    container.appendChild(toast);
    
    // 5秒後に自動消去
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 5000);
}

// -------------------------------------------------------------
// イベント詳細モーダルの制御 (v3)
// -------------------------------------------------------------
function openDetailModal(eventId) {
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    
    const oshiName = event.oshi === 'idol-a' ? 'アイドルA' : event.oshi === 'vtuber-b' ? 'VTuber B' : 'グループX';
    const typeName = event.type === 'live' ? 'イベント' : event.type === 'stream' ? '生配信' : event.type === 'ticket' ? '締切' : 'メディア';
    
    // 値の書き換え
    document.getElementById('detail-oshi-name').textContent = oshiName;
    document.getElementById('detail-title').textContent = event.title;
    document.getElementById('detail-oshi-label').textContent = oshiName;
    
    // 日付フォーマット
    const dateObj = new Date(event.date);
    const dateFormatted = `${dateObj.getFullYear()}年${String(dateObj.getMonth() + 1).padStart(2, '0')}月${String(dateObj.getDate()).padStart(2, '0')}日 ${event.time || '未定'}`;
    document.getElementById('detail-datetime').textContent = dateFormatted;
    
    // バッジ
    const badge = document.getElementById('detail-type-badge');
    badge.textContent = typeName;
    badge.className = `timeline-type-badge event-${event.type}`;
    
    // メモ
    document.getElementById('detail-memo-text').textContent = event.memo || '詳細な情報はありません。';
    
    // リンクボタンの構築
    const linksContainer = document.getElementById('detail-links-container');
    linksContainer.innerHTML = '';
    
    const eventLinks = event.links || [];
    if (eventLinks.length > 0) {
        eventLinks.forEach(link => {
            const a = document.createElement('a');
            a.href = link.url;
            a.target = '_blank';
            a.className = `detail-link-btn detail-link-btn-${link.type || 'generic'}`;
            a.innerHTML = link.label;
            linksContainer.appendChild(a);
        });
    } else {
        // リンクが設定されていない場合のダミーリンク生成
        const a = document.createElement('a');
        a.href = '#';
        a.className = `detail-link-btn detail-link-btn-generic`;
        a.innerHTML = '🔗 公式情報サイトを確認する';
        a.onclick = (e) => {
            e.preventDefault();
            showToast('🔗 ダミーリンク', '本番環境では公式の各URLに直接遷移します。', 'success');
        };
        linksContainer.appendChild(a);
    }
    
    // 表示
    document.getElementById('event-detail-modal').classList.remove('hidden');
}

function closeDetailModal() {
    document.getElementById('event-detail-modal').classList.add('hidden');
}

// -------------------------------------------------------------
// Googleカレンダーエクスポート ＆ 自動通知トグル制御 (v4)
// -------------------------------------------------------------
function addToGoogleCalendarFromModal() {
    const title = document.getElementById('detail-title').textContent;
    showToast(
        '📅 Googleカレンダー連携',
        `「${title}」をあなたのGoogleカレンダーに登録しました！`,
        'success'
    );
}

function toggleAutoNotification(service) {
    let serviceName = '外部サービス';
    let isChecked = false;
    
    if (service === 'line') {
        serviceName = 'LINE Notify';
        isChecked = document.getElementById('toggle-auto-line').checked;
    } else if (service === 'discord') {
        serviceName = 'Discord Webhook';
        isChecked = document.getElementById('toggle-auto-discord').checked;
    } else if (service === 'google') {
        serviceName = 'Google カレンダー';
        isChecked = document.getElementById('toggle-auto-google').checked;
    }
    
    const statusText = isChecked ? 'ON' : 'OFF';
    const type = isChecked ? 'success' : 'ticket';
    const icon = isChecked ? '🔔' : '🔕';
    
    showToast(
        `${icon} 通知設定変更`,
        `${serviceName}への予定の自動同期・通知を ${statusText} にしました。`,
        type
    );
}

// -------------------------------------------------------------
// 外部サービス連携成功モーダルの制御 (v5)
// -------------------------------------------------------------
function openIntegrationSuccessModal(service) {
    const iconEl = document.getElementById('int-success-icon');
    const titleEl = document.getElementById('int-success-title');
    const msgEl = document.getElementById('int-success-message');
    
    // アイコンのクラス初期化
    iconEl.className = '';
    
    if (service === 'line') {
        iconEl.classList.add('fa-brands', 'fa-line', 'icon-line');
        titleEl.textContent = 'LINE Notify 連携成功！';
        msgEl.innerHTML = `
            LINEアカウントとの連携に成功しました！<br><br>
            <strong>✨ 連携のメリット:</strong><br>
            ・毎朝当日の推しスケジュールを自動でお届けします。<br>
            ・生配信開始の5分〜15分前に、LINEへ直前リマインド通知をお送りします。<br>
            ・チケットやグッズの締切当日朝にも自動で警告メッセージが送信されます。
        `;
    } else if (service === 'discord') {
        iconEl.classList.add('fa-brands', 'fa-discord', 'icon-discord');
        titleEl.textContent = 'Discord Webhook 連携成功！';
        msgEl.innerHTML = `
            Discordサーバーとの連携に成功しました！<br><br>
            <strong>✨ 連携のメリット:</strong><br>
            ・設定したチャンネルへ、推しの新規イベント情報が自動投稿されます。<br>
            ・配信開始時にサーバーのメンバーにメンション（@here 等）付きで自動通知できます。<br>
            ・コミュニティ全体での予定共有・同時視聴会などの連携がスムーズになります。
        `;
    } else if (service === 'google') {
        iconEl.classList.add('fa-brands', 'fa-google', 'icon-google');
        titleEl.textContent = 'Google カレンダー 同期成功！';
        msgEl.innerHTML = `
            Googleカレンダーとの同期に成功しました！<br><br>
            <strong>✨ 連携のメリット:</strong><br>
            ・推し活スケジュールが、Googleカレンダー上に専用レイヤーとして自動表示されます。<br>
            ・ご自身のプライベート予定（バイト、仕事、学校など）と重ね合わせて、推し活の計画が立てやすくなります。<br>
            ・カレンダーの同期設定から、いつでも自動更新の間隔をカスタマイズできます。
        `;
    }
    
    document.getElementById('integration-success-modal').classList.remove('hidden');
}

function closeIntegrationSuccessModal() {
    document.getElementById('integration-success-modal').classList.add('hidden');
}
