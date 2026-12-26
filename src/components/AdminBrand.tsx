/** Logo trong trang quản trị, tự đổi theo giao diện sáng/tối (xem custom.scss). */
function Mark({ size }: { size: number }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="brand-on-light" src="/brand/logo-dark.svg" alt="thedeepbuild" width={size} height={size} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="brand-on-dark" src="/brand/logo-light.svg" alt="thedeepbuild" width={size} height={size} />
    </>
  )
}

export const Logo = () => <Mark size={96} />
export const Icon = () => <Mark size={24} />
