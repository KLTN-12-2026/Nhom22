import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="page page-not-found">
      <header>
        <Link className="brand" href="/">
          <img className="brand-mark" src="/shared/assets/mascot-mark.svg" alt="" width="28" height="28" />
          <span>Vocab<span className="brand-accent">Learning</span></span>
        </Link>
      </header>
      <main className="sheet" id="main" aria-labelledby="page-title">
        <div className="form-head">
          <div className="form-code"><span>Lỗi 404</span></div>
          <h1 id="page-title">Không tìm thấy trang</h1>
          <p>Đường dẫn này không còn hoặc bạn gõ nhầm địa chỉ.</p>
        </div>
        <div className="row">
          <Link className="btn btn-primary" href="/">Về trang chủ</Link>
          <Link className="btn btn-secondary" href="/hom-nay">Về trang Hôm nay</Link>
          <Link className="btn btn-quiet" href="/thu-vien">Xem thư viện</Link>
        </div>
      </main>
    </div>
  );
}
