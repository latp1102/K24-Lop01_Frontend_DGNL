export function formatPrice(value) {
  const price = Number(value);
  return `${new Intl.NumberFormat('vi-VN').format(Number.isFinite(price) ? price : 0)} ₫`;
}

export const STATUS_LABEL = {
  active: 'Đang phát hành',
  inactive: 'Ngừng phát hành',
};
