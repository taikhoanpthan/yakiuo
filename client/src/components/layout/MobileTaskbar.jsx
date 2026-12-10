import { EllipsisOutlined } from "@ant-design/icons";
import { Dropdown } from "antd";
import { motion } from "framer-motion";

const MobileTaskbar = ({ items, pathname, onNavigate }) => {
  const hasMore = items.length > 5;
  const visibleItems = hasMore ? items.slice(0, 4) : items;
  const moreItems = hasMore ? items.slice(4) : [];
  const moreActive = moreItems.some((item) => pathname === item.key || pathname.startsWith(`${item.key}/`));
  return (
  <nav className="erp-mobile-taskbar" aria-label="Điều hướng mobile">
    {visibleItems.map((item) => {
      const active = pathname === item.key || pathname.startsWith(`${item.key}/`);

      return (
        <button
          key={item.key}
          type="button"
          aria-label={item.label}
          aria-current={active ? "page" : undefined}
          onClick={() => onNavigate(item.key)}
          className={`erp-mobile-task-item ${active ? "is-active" : ""}`}
        >
          {active && (
            <motion.span
              layoutId="mobile-nav-active"
              className="erp-mobile-task-active"
              transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.7 }}
            />
          )}
          <motion.span
            className="erp-mobile-task-icon"
            animate={{ scale: active ? 1.05 : 1, y: active ? -1 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 28, mass: 0.55 }}
          >
            {item.icon}
          </motion.span>
          <span className="erp-mobile-task-label">{item.shortLabel || item.label}</span>
        </button>
      );
    })}
    {moreItems.length > 0 && (
      <Dropdown trigger={["click"]} placement="topRight" styles={{ root: { zIndex: 10001 } }} menu={{ items: moreItems.map((item) => ({ key: item.key, label: item.label, icon: item.icon })), onClick: ({ key }) => onNavigate(key) }}>
        <button type="button" className={`erp-mobile-task-item ${moreActive ? "is-active" : ""}`} aria-label="Thêm mục điều hướng" aria-current={moreActive ? "page" : undefined}>
          {moreActive && <span className="erp-mobile-task-active" />}
          <span className="erp-mobile-task-icon"><EllipsisOutlined /></span><span className="erp-mobile-task-label">Thêm</span>
        </button>
      </Dropdown>
    )}
  </nav>
  );
};

export default MobileTaskbar;
