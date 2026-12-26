export const formatPrice = (vnd: number) =>
  vnd === 0 ? 'Miễn phí' : `${new Intl.NumberFormat('vi-VN').format(vnd)}đ`
