// 从这里开始布置你的店。每一项都有可直接试玩的示例。
// 改文字时保留引号、逗号和方括号。换照片可以直接用同名 JPG 覆盖 photos/ 里的插画。
// 如果上传 PNG 或 WebP，把下面对应的 src 改成实际文件名（含扩展名）。
window.CONTENT = {
  name: '蒙卉玥',                // 昵称，会出现在房间里的招牌和信封上
  cafe: '圣诞咖啡厅',            // 店名
  palette: 'christmas',         // 房间配色，可选 christmas、mintchoco、lavender、mintcore
  date: '12.25',                // 横幅上的日期或短句

  bgm: {
    src: './audio/bgm.m4a',
    title: '圣诞咖啡厅 BGM',
    artist: '私人音频',
    source: '',
    license: '仅供私人使用',
    licenseUrl: '',
    volume: 0.55,               // 0 为静音，1 为最大音量
  },

  photos: {
    hero:   { src: 'photos/hero.jpg',    hint: '窗前相框 · 竖图' },
    banner: { src: 'photos/banner.jpg',  hint: '左墙横幅中的照片 · 竖图' },
    c1: { src: 'photos/card-01.jpg', hint: '特典小卡 01 · 竖图' },
    c2: { src: 'photos/card-02.jpg', hint: '特典小卡 02 · 竖图' },
    c3: { src: 'photos/card-03.jpg', hint: '特典小卡 03 · 方图', fit: 'contain' },
    c4: { src: 'photos/card-04.jpg', hint: '特典小卡 04 · 竖图' },
    c5: { src: 'photos/card-05.jpg', hint: '特典小卡 05 · 竖图' },
    c6: { src: 'photos/card-06.jpg', hint: '特典小卡 06 · 竖图' },
    c7: { src: 'photos/card-07.jpg', hint: '特典小卡 07 · 竖图' },
    c8: { src: 'photos/card-08.jpg', hint: '特典小卡 08 · 竖图' },
    f1: { src: 'photos/film-01.jpg', hint: '回忆胶卷 01 · 横图' },
    f2: { src: 'photos/film-02.jpg', hint: '回忆胶卷 02 · 横图' },
    f3: { src: 'photos/film-03.jpg', hint: '回忆胶卷 03 · 横图' },
    f4: { src: 'photos/film-04.jpg', hint: '回忆胶卷 04 · 横图' },
    f5: { src: 'photos/film-05.jpg', hint: '回忆胶卷 05 · 横图' },
    f6: { src: 'photos/film-06.jpg', hint: '回忆胶卷 06 · 横图' },
    f7: { src: 'photos/film-07.jpg', hint: '回忆胶卷 07 · 横图' },
  },

  wish: {
    line: '圣诞树下的蜡烛点好了，闭上眼睛许个愿吧。',
    after: '愿望收好了。圣诞快乐——先喝一口热可可。',
  },
  angel: {
    title: '来，在圣诞树前拍一张。',
    caption: '圣诞夜 · 靠窗的位置',     // 洗出来的拍立得下方的小字
  },

  // photo 对应上面的照片编号，text 印在卡背。可用 \n 换行。
  cards: [
    { photo: 'c1', no: '01', text: '鞋拔子立正' },
    { photo: 'c2', no: '02', text: '小小玥一只' },
    { photo: 'c3', no: '03', text: '小小玥一只' },
    { photo: 'c4', no: '04', text: '小小玥一只' },
    { photo: 'c5', no: '05', text: '小小玥一只' },
    { photo: 'c6', no: '06', text: '大侠贝贝' },
    { photo: 'c7', no: '07', text: '立正汗脚' },
    { photo: 'c8', no: '08', text: 'SSR小小小玥' },
  ],

  // 每颗扭蛋刮开后会露出一张券。标题和描述宜短，手机上也能一眼读完。
  coupons: [
    { icon: '☕', title: '续杯券', desc: '今晚的热可可，喝完再添一杯。' },
    { icon: '🍪', title: '姜饼券', desc: '挑一块最像你的姜饼人。' },
    { icon: '🌟', title: '好运星券', desc: '愿你回家的路上，雪刚好停。' },
  ],

  // 一行是一格，按拉出顺序排。date 和 text 都可以留空；last 是卷尾的寄语。
  film: {
    frames: [
      { photo: 'f1', date: '', text: '' },
      { photo: 'f2', date: '', text: '' },
      { photo: 'f3', date: '', text: '' },
      { photo: 'f4', date: '', text: '' },
      { photo: 'f5', date: '', text: '' },
      { photo: 'f6', date: '', text: '' },
      { photo: 'f7', date: '', text: '' },
    ],
    last: '明年的圣诞，我们再拍一卷吧。',
  },

  // 每一条会贴成一张便签。想配声音，就把录音放进 audio/ 并填好 audio 路径。
  // guestbookSignature 是访客在本机新贴便签时使用的默认署名。
  guestbookSignature: '今晚的客人',
  guestbook: [
    { from: '菲菲大王', text: '哈喽圣诞快乐快乐，猪蒙卉玥天天开森^^', audio: '' },
    { from: '立正小王', text: '嗷嗷嗷，奥嗷嗷哦啊，嗷嗷！', audio: '' },
    { from: '贝贝女王', text: '汪汪，汪汪汪汪，汪汪汪嗷！！', audio: '' },
  ],

  // 信：to 是抬头，body 每段占一行（打开后会逐段浮现），from 是落款，date 显示在落款下方。
  letter: {
    to: '致我的好朋友蒙卉玥：',
    body: [
      '圣诞节快乐！！',
      '其实我有点不知道该说什么好，好久没有写这种信，或许会有些词不达意。我们虽然已经很少像以前那样整天的一直一直聊天，都各自有各自的事要忙，但是我心里一直觉得我们是最好的朋友。',
      '这份礼物是我在网上偶尔刷到的，我当时看到的时候就在想要给你做一个。',
      '你说想开一家咖啡厅，经营一些呆萌安静的生活，所以这是一家圣诞咖啡店，送给你。',
      '圣诞快乐，玩得开心哦。',
    ],
    from: '菲菲大王 (_ _).｡o○',
    date: 'ps：致谢 DeepSeek',
  },
  finale: '圣诞快乐。走之前，把最后一块姜饼也带上吧。',
};
