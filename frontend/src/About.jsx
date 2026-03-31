import React from 'react';

function About() {
  return (
    <div className="container">
      <h1>Thông tin sinh viên</h1>
      <div className="card about-card">
        <div className="info-row">
          <strong>Họ tên:</strong>
          <span>Hồ Văn Diện</span>
        </div>
        <div className="info-row">
          <strong>Mã số sinh viên:</strong>
          <span>2251220214</span>
        </div>
        <div className="info-row">
          <strong>Lớp:</strong>
          <span>22ct5</span>
        </div>
      </div>
      <div className="about-description">
        <p>Ứng dụng này là phần minh chứng cho dự án thực hành DevOps cơ bản.</p>
        <p>Hệ thống bao gồm: <strong>React Frontend</strong>, <strong>Node.js Backend</strong>, và <strong>MongoDB Database</strong>.</p>
      </div>
    </div>
  );
}

export default About;
