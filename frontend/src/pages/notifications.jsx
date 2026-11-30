function Notifications() {
  const notifications = [
    { name: "Rahul", action: "started following you.", time: "2m", avatar: "https://i.pravatar.cc/80?img=12" },
    { name: "Priya", action: "liked your post.", time: "18m", avatar: "https://i.pravatar.cc/80?img=47" },
    { name: "Sandeep", action: "commented on your post.", time: "1h", avatar: "https://i.pravatar.cc/80?img=15" },
  ];

  return (
    <div className="page-shell notifications-page">
      <header className="page-heading"><div><span className="home-eyebrow">STAY IN THE LOOP</span><h1>Notifications</h1><p>Recent activity from your community.</p></div></header>
      <section className="notification-list">
        {notifications.map((item) => (
          <article className="page-panel notification-item" key={item.name}>
            <img src={item.avatar} alt="" />
            <p><strong>{item.name}</strong> {item.action}</p>
            <time>{item.time}</time>
          </article>
        ))}
      </section>
    </div>
  );
}

export default Notifications;
