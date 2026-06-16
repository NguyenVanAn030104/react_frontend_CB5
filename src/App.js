import React, { useState, useEffect, useCallback } from 'react';

function App() {
  const [token, setToken] = useState('');
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  
  // State cho Form Filter
  const [filterTitle, setFilterTitle] = useState('');
  const [filterAuthor, setFilterAuthor] = useState('');

  // State cho Form Thêm/Sửa
  const [formData, setFormData] = useState({ title: '', author: '', price: '', quantity: '' });
  const [editId, setEditId] = useState(null);

  // Gọi API lấy danh sách sách
  const fetchBooks = useCallback(async () => {
    if (!token) return;
    try {
      let url = `http://127.0.0.1:8000/api/books/?page=${page}&size=${size}`;
      if (filterTitle) url += `&title=${filterTitle}`;
      if (filterAuthor) url += `&author=${filterAuthor}`;

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setBooks(data.results);
        setTotalPages(Math.ceil(data.count / size));
      }
    } catch (error) {
      console.error("Lỗi lấy dữ liệu:", error);
    }
  }, [page, size, filterTitle, filterAuthor, token]);

  // Tự động gọi lại API khi đổi trang, đổi size hoặc lọc
  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  // Thêm mới hoặc Cập nhật sách
  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editId ? `http://127.0.0.1:8000/api/books/${editId}/` : 'http://127.0.0.1:8000/api/books/';
    const method = editId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    });

    if (response.ok) {
      alert(editId ? "Cập nhật thành công!" : "Thêm mới thành công!");
      setFormData({ title: '', author: '', price: '', quantity: '' });
      setEditId(null);
      fetchBooks();
    } else {
      alert("Có lỗi xảy ra, vui lòng kiểm tra lại data hoặc token.");
    }
  };

  // Xem chi tiết sách
  const handleDetail = async (id) => {
    const response = await fetch(`http://127.0.0.1:8000/api/books/${id}/`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    if (response.ok) {
      alert(`CHI TIẾT SÁCH:\n- ID: ${data.id}\n- Tên: ${data.title}\n- Tác giả: ${data.author}\n- Giá: ${data.price}đ\n- Số lượng: ${data.quantity}`);
    }
  };

  // Xóa sách
  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa cuốn sách này?")) {
      const response = await fetch(`http://127.0.0.1:8000/api/books/${id}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        alert("Xóa thành công!");
        fetchBooks();
      }
    }
  };

  // Đẩy dữ liệu lên form để sửa
  const handleEditClick = (book) => {
    setEditId(book.id);
    setFormData({ title: book.title, author: book.author, price: book.price, quantity: book.quantity });
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center text-primary mb-4">Hệ Thống Quản Lý Sách</h2>
      
      {/* Ô nhập Token để xác thực */}
      <div className="alert alert-warning">
        <label className="fw-bold">🔑 Dán Access Token JWT vào đây để kết nối API:</label>
        <input type="text" className="form-control mt-2" placeholder="eyJh..." value={token} onChange={(e) => setToken(e.target.value)} />
      </div>

      <div className="row">
        {/* Cột trái: Form chức năng */}
        <div className="col-md-4">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-dark text-white">🔍 Bộ Lọc Tìm Kiếm</div>
            <div className="card-body">
              <input type="text" className="form-control mb-3" placeholder="Lọc theo Tên sách" value={filterTitle} onChange={(e) => setFilterTitle(e.target.value)} />
              <input type="text" className="form-control" placeholder="Lọc theo Tác giả" value={filterAuthor} onChange={(e) => setFilterAuthor(e.target.value)} />
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-header bg-success text-white">📝 {editId ? "Sửa thông tin sách" : "Thêm sách mới"}</div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <input required type="text" className="form-control mb-2" placeholder="Tên sách" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                <input required type="text" className="form-control mb-2" placeholder="Tác giả" value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} />
                <input required type="number" className="form-control mb-2" placeholder="Giá tiền" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
                <input required type="number" className="form-control mb-3" placeholder="Số lượng" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} />
                
                <button type="submit" className={editId ? "btn btn-warning w-100 fw-bold" : "btn btn-success w-100 fw-bold"}>
                  {editId ? "Lưu Cập Nhật" : "Thêm Mới"}
                </button>
                {editId && <button type="button" className="btn btn-secondary w-100 mt-2" onClick={() => {setEditId(null); setFormData({ title: '', author: '', price: '', quantity: '' })}}>Hủy</button>}
              </form>
            </div>
          </div>
        </div>

        {/* Cột phải: Bảng dữ liệu */}
        <div className="col-md-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th className="text-center">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {books.length > 0 ? books.map(book => (
                    <tr key={book.id}>
                      <td className="fw-bold">{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.price}đ</td>
                      <td>{book.quantity}</td>
                      <td className="text-center">
                        <button className="btn btn-info btn-sm me-1 text-white" onClick={() => handleDetail(book.id)}>Detail</button>
                        <button className="btn btn-warning btn-sm me-1" onClick={() => handleEditClick(book)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(book.id)}>Delete</button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="5" className="text-center text-muted">Chưa có dữ liệu hoặc chưa nhập Token...</td></tr>
                  )}
                </tbody>
              </table>

              {/* Phân trang */}
              <div className="d-flex justify-content-between align-items-center mt-3">
                <div>
                  <span className="me-2">Hiển thị:</span>
                  <select className="form-select form-select-sm d-inline-block w-auto" value={size} onChange={(e) => {setSize(e.target.value); setPage(1);}}>
                    <option value={20}>20</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <div>
                  <button className="btn btn-outline-primary btn-sm me-2" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                  <span className="me-3 fw-bold">Trang {page} / {totalPages || 1}</span>
                  <button className="btn btn-outline-primary btn-sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;