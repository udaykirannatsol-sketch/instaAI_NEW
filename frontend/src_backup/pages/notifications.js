function Notifications() {
  const notifications = [
    "Rahul started following you.",
    "Priya liked your post.",
    "Sandeep commented on your post.",
  ];

  return (
    <div>
      <h1>Notifications 🔔</h1>

      {notifications.map((item, index) => (
        <div className="card notification-item" key={index}>
          {item}
        </div>
      ))}
    </div>
  );
}

export default Notifications;