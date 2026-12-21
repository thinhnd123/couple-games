export const FLAG_REGIONS = [
  'all',
  'Châu Á',
  'Châu Âu',
  'Châu Mỹ',
  'Châu Phi',
  'Châu Đại Dương',
];

export const getFlagUrl = (code, size = 'w320') =>
  `https://flagcdn.com/${size}/${String(code).toLowerCase()}.png`;

// Bản đồ châu lục (193 thành viên LHQ + VA, PS)
const REGION_BY_CODE = {
  // Châu Á
  af: 'Châu Á', am: 'Châu Á', az: 'Châu Á', bh: 'Châu Á', bd: 'Châu Á',
  bt: 'Châu Á', bn: 'Châu Á', kh: 'Châu Á', cn: 'Châu Á', cy: 'Châu Á',
  ge: 'Châu Á', in: 'Châu Á', id: 'Châu Á', ir: 'Châu Á', iq: 'Châu Á',
  il: 'Châu Á', jp: 'Châu Á', jo: 'Châu Á', kz: 'Châu Á', kp: 'Châu Á',
  kr: 'Châu Á', kw: 'Châu Á', kg: 'Châu Á', la: 'Châu Á', lb: 'Châu Á',
  my: 'Châu Á', mv: 'Châu Á', mn: 'Châu Á', mm: 'Châu Á', np: 'Châu Á',
  om: 'Châu Á', pk: 'Châu Á', ps: 'Châu Á', ph: 'Châu Á', qa: 'Châu Á',
  sa: 'Châu Á', sg: 'Châu Á', lk: 'Châu Á', sy: 'Châu Á', tj: 'Châu Á',
  th: 'Châu Á', tl: 'Châu Á', tr: 'Châu Á', tm: 'Châu Á', ae: 'Châu Á',
  uz: 'Châu Á', vn: 'Châu Á', ye: 'Châu Á',

  // Châu Âu
  al: 'Châu Âu', ad: 'Châu Âu', at: 'Châu Âu', by: 'Châu Âu', be: 'Châu Âu',
  ba: 'Châu Âu', bg: 'Châu Âu', hr: 'Châu Âu', cz: 'Châu Âu', dk: 'Châu Âu',
  ee: 'Châu Âu', fi: 'Châu Âu', fr: 'Châu Âu', de: 'Châu Âu', gr: 'Châu Âu',
  hu: 'Châu Âu', is: 'Châu Âu', ie: 'Châu Âu', it: 'Châu Âu', lv: 'Châu Âu',
  li: 'Châu Âu', lt: 'Châu Âu', lu: 'Châu Âu', mt: 'Châu Âu', md: 'Châu Âu',
  mc: 'Châu Âu', me: 'Châu Âu', nl: 'Châu Âu', mk: 'Châu Âu', no: 'Châu Âu',
  pl: 'Châu Âu', pt: 'Châu Âu', ro: 'Châu Âu', ru: 'Châu Âu', sm: 'Châu Âu',
  rs: 'Châu Âu', sk: 'Châu Âu', si: 'Châu Âu', es: 'Châu Âu', se: 'Châu Âu',
  ch: 'Châu Âu', ua: 'Châu Âu', gb: 'Châu Âu', va: 'Châu Âu',

  // Châu Mỹ
  ag: 'Châu Mỹ', ar: 'Châu Mỹ', bs: 'Châu Mỹ', bb: 'Châu Mỹ', bz: 'Châu Mỹ',
  bo: 'Châu Mỹ', br: 'Châu Mỹ', ca: 'Châu Mỹ', cl: 'Châu Mỹ', co: 'Châu Mỹ',
  cr: 'Châu Mỹ', cu: 'Châu Mỹ', dm: 'Châu Mỹ', do: 'Châu Mỹ', ec: 'Châu Mỹ',
  sv: 'Châu Mỹ', gd: 'Châu Mỹ', gt: 'Châu Mỹ', gy: 'Châu Mỹ', ht: 'Châu Mỹ',
  hn: 'Châu Mỹ', jm: 'Châu Mỹ', mx: 'Châu Mỹ', ni: 'Châu Mỹ', pa: 'Châu Mỹ',
  py: 'Châu Mỹ', pe: 'Châu Mỹ', kn: 'Châu Mỹ', lc: 'Châu Mỹ', vc: 'Châu Mỹ',
  sr: 'Châu Mỹ', tt: 'Châu Mỹ', us: 'Châu Mỹ', uy: 'Châu Mỹ', ve: 'Châu Mỹ',

  // Châu Phi
  dz: 'Châu Phi', ao: 'Châu Phi', bj: 'Châu Phi', bw: 'Châu Phi', bf: 'Châu Phi',
  bi: 'Châu Phi', cv: 'Châu Phi', cm: 'Châu Phi', cf: 'Châu Phi', td: 'Châu Phi',
  km: 'Châu Phi', cg: 'Châu Phi', cd: 'Châu Phi', ci: 'Châu Phi', dj: 'Châu Phi',
  eg: 'Châu Phi', gq: 'Châu Phi', er: 'Châu Phi', sz: 'Châu Phi', et: 'Châu Phi',
  ga: 'Châu Phi', gm: 'Châu Phi', gh: 'Châu Phi', gn: 'Châu Phi', gw: 'Châu Phi',
  ke: 'Châu Phi', ls: 'Châu Phi', lr: 'Châu Phi', ly: 'Châu Phi', mg: 'Châu Phi',
  mw: 'Châu Phi', ml: 'Châu Phi', mr: 'Châu Phi', mu: 'Châu Phi', ma: 'Châu Phi',
  mz: 'Châu Phi', na: 'Châu Phi', ne: 'Châu Phi', ng: 'Châu Phi', rw: 'Châu Phi',
  st: 'Châu Phi', sn: 'Châu Phi', sc: 'Châu Phi', sl: 'Châu Phi', so: 'Châu Phi',
  za: 'Châu Phi', ss: 'Châu Phi', sd: 'Châu Phi', tz: 'Châu Phi', tg: 'Châu Phi',
  tn: 'Châu Phi', ug: 'Châu Phi', zm: 'Châu Phi', zw: 'Châu Phi',

  // Châu Đại Dương
  au: 'Châu Đại Dương', fj: 'Châu Đại Dương', ki: 'Châu Đại Dương',
  mh: 'Châu Đại Dương', fm: 'Châu Đại Dương', nr: 'Châu Đại Dương',
  nz: 'Châu Đại Dương', pw: 'Châu Đại Dương', pg: 'Châu Đại Dương',
  ws: 'Châu Đại Dương', sb: 'Châu Đại Dương', to: 'Châu Đại Dương',
  tv: 'Châu Đại Dương', vu: 'Châu Đại Dương',
};

const displayVi = new Intl.DisplayNames(['vi'], { type: 'region' });
const displayEn = new Intl.DisplayNames(['en'], { type: 'region' });
const displayZh = new Intl.DisplayNames(['zh-CN'], { type: 'region' });

export const flagsData = Object.keys(REGION_BY_CODE).map((code) => {
  const upper = code.toUpperCase();
  return {
    code,
    vi: displayVi.of(upper) || upper,
    en: displayEn.of(upper) || upper,
    zh: displayZh.of(upper) || upper,
    region: REGION_BY_CODE[code],
  };
});