export const TRIAL_WORDS = [
  { tu: 'receipt', tuLoai: 'n.', phienAm: '/rɪˈsiːt/', nghiaVi: 'biên lai, giấy biên nhận', viDuEn: 'Please keep the receipt in case you want a refund.', dichVi: 'Hãy giữ biên lai phòng khi bạn muốn hoàn tiền.' },
  { tu: 'postpone', tuLoai: 'v.', phienAm: '/pəˈspoʊn/', nghiaVi: 'hoãn lại, dời lại', viDuEn: 'They postponed the meeting until Friday.', dichVi: 'Họ dời cuộc họp sang thứ Sáu.' },
  { tu: 'colleague', tuLoai: 'n.', phienAm: '/ˈkɑːliːɡ/', nghiaVi: 'đồng nghiệp', viDuEn: 'I had lunch with a colleague from sales.', dichVi: 'Tôi ăn trưa với một đồng nghiệp bên kinh doanh.' },
  { tu: 'warranty', tuLoai: 'n.', phienAm: '/ˈwɔːrənti/', nghiaVi: 'giấy bảo hành, sự bảo hành', viDuEn: 'The laptop comes with a two-year warranty.', dichVi: 'Máy tính này được bảo hành hai năm.' },
  { tu: 'reimburse', tuLoai: 'v.', phienAm: '/ˌriːɪmˈbɜːrs/', nghiaVi: 'hoàn trả tiền đã chi', viDuEn: 'The company will reimburse your travel costs.', dichVi: 'Công ty sẽ hoàn lại chi phí đi lại cho bạn.' },
];

export const trialStart = () => ({
  queue: [
    ...TRIAL_WORDS.map((_, index) => ({ index, step: 'XEM' })),
    ...TRIAL_WORDS.map((_, index) => ({ index, step: 'GO' })),
  ],
  wrong: [],
});

export function trialNext({ queue, wrong }, correct = true) {
  const [current, ...rest] = queue;
  if (!current || current.step === 'XEM' || correct) return { queue: rest, wrong };
  return {
    queue: [...rest, current],
    wrong: wrong.includes(current.index) ? wrong : [...wrong, current.index],
  };
}
