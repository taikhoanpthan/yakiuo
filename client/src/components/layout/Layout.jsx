import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  Badge,
  Button,
  Dropdown,
  Drawer,
  Empty,
  Layout as AntLayout,
  Popover,
  Space,
  Tooltip,
  message,
  notification,
} from "antd";

import {
  AppstoreOutlined,
  BellOutlined,
  CheckSquareOutlined,
  CommentOutlined,
  CoffeeOutlined,
  CrownOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  HistoryOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ReloadOutlined,
  TeamOutlined,
  ToolOutlined,
  UserOutlined,
  WarningOutlined,
} from "@ant-design/icons";

import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { motion } from "framer-motion";

import dayjs from "dayjs";

import { useAuth } from "../../store/AuthContext";
import { useTheme } from "../../store/ThemeContext";

import { getNotifications } from "../../services/notificationService";

import { onSocketConnected, onSystemFeaturesChanged, onSystemNotificationChanged, onSystemPermissionsChanged } from "../../services/socket";
import { getMyPermissions, getSystemStatus } from "../../services/system.service";
import { queryClient } from "../../lib/queryClient";
import MobileTaskbar from "./MobileTaskbar";
import DesktopSidebar from "./DesktopSidebar";
import HamsterLoader from "../common/HamsterLoader";
import UserAvatar from "../common/UserAvatar";
import EmployeeDetail from "../../pages/users/EmployeeDetail";

const { Content, Header, Sider } = AntLayout;

const getNotificationTypeConfig = (type) => {
  switch (type) {
    case "success":
      return {
        label: "Thành công",
        icon: <CheckCircleOutlined />,
        background: "#ecfdf3",
        color: "#15803d",
      };
    case "warning":
      return {
        label: "Cảnh báo",
        icon: <WarningOutlined />,
        background: "#fffbeb",
        color: "#b45309",
      };
    case "error":
      return {
        label: "Quan trọng",
        icon: <ExclamationCircleOutlined />,
        background: "#fef2f2",
        color: "#dc2626",
      };
    default:
      return {
        label: "Thông tin",
        icon: <InfoCircleOutlined />,
        background: "#eff6ff",
        color: "#2563eb",
      };
  }
};

const ThemeToggle = ({ isDark, onChange }) => (
  <label
    className="erp-theme-switch"
    aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
  >
    <input
      className="erp-theme-switch__checkbox"
      type="checkbox"
      checked={isDark}
      onChange={onChange}
    />
    <span className="erp-theme-switch__container" aria-hidden="true">
      <span className="erp-theme-switch__clouds" />
      <span className="erp-theme-switch__stars">
        <svg fill="none" viewBox="0 0 144 55" xmlns="http://www.w3.org/2000/svg">
          <path fill="currentColor" d="M135.831 3.007C135.055 3.85 134.111 4.299 133 4.354c1.111.055 2.055.504 2.831 1.357.776.843 1.165 1.852 1.165 3.016 0-.77.176-1.476.529-2.136.361-.66.847-1.192 1.455-1.586.618-.403 1.288-.614 2.02-.651-1.12-.064-2.064-.504-2.84-1.347C137.384 2.163 136.996 1.164 136.996 0c0 1.164-.389 2.163-1.165 3.007ZM31 23.354c1.111-.055 2.055-.504 2.831-1.347.776-.844 1.165-1.843 1.165-3.007 0 1.164.389 2.163 1.165 3.007.776.843 1.72 1.283 2.84 1.347-.732.037-1.402.248-2.02.651-.609.394-1.094.926-1.456 1.586-.353.66-.529 1.366-.529 2.136 0-1.164-.388-2.173-1.165-3.016-.776-.853-1.72-1.302-2.831-1.357ZM0 36.354c1.111-.055 2.055-.504 2.831-1.347C3.608 34.163 3.996 33.164 3.996 32c0 1.164.388 2.163 1.164 3.007.776.843 1.72 1.283 2.84 1.347-.732.037-1.402.248-2.02.651-.608.394-1.094.926-1.455 1.586-.353.66-.529 1.366-.529 2.136 0-1.164-.388-2.173-1.165-3.016C2.055 36.858 1.111 36.409 0 36.354ZM56.831 24.007c-.776.843-1.72 1.292-2.831 1.347 1.111.055 2.055.504 2.831 1.357.776.843 1.165 1.852 1.165 3.016 0-.77.176-1.476.529-2.136.362-.66.847-1.192 1.456-1.586.617-.403 1.288-.614 2.02-.651-1.12-.064-2.064-.504-2.84-1.347C58.384 23.163 57.996 22.164 57.996 21c0 1.164-.389 2.163-1.165 3.007ZM81 25.354c1.111-.055 2.055-.504 2.831-1.347C84.608 23.163 84.996 22.164 84.996 21c0 1.164.388 2.163 1.164 3.007.776.843 1.72 1.283 2.84 1.347-.732.037-1.402.248-2.02.651-.609.394-1.094.926-1.456 1.586-.353.66-.529 1.366-.529 2.136 0-1.164-.388-2.173-1.164-3.016-.776-.853-1.72-1.302-2.831-1.357ZM136 36.354c1.111-.055 2.055-.504 2.831-1.347.776-.844 1.165-1.843 1.165-3.007 0 1.164.388 2.163 1.164 3.007.776.843 1.72 1.283 2.84 1.347-.732.037-1.402.248-2.02.651-.608.394-1.094.926-1.455 1.586-.353.66-.529 1.366-.529 2.136 0-1.164-.388-2.173-1.165-3.016-.776-.853-1.72-1.302-2.831-1.357Z" />
        </svg>
      </span>
      <span className="erp-theme-switch__circle"><span className="erp-theme-switch__sun-moon"><span className="erp-theme-switch__moon"><i /><i /><i /></span></span></span>
      <span className="erp-theme-switch__shooting-star" /><span className="erp-theme-switch__meteor" />
      <span className="erp-theme-switch__cluster"><i /><i /><i /><i /><i /></span>
    </span>
  </label>
);

// =====================================================
// LAYOUT
// =====================================================

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { logout, user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  // ===================================================
  // STATE
  // ===================================================

  const [collapsed, setCollapsed] = useState(false);

  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [tabletMenuOpen, setTabletMenuOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [expandedNotificationIds, setExpandedNotificationIds] = useState(() => new Set());

  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [features, setFeatures] = useState({ cfs: true, caro: true, chess: true });
  const [permissions, setPermissions] = useState([]);
  const lastNotificationAccountRef = useRef(null);

  useEffect(() => {
    const openUserDetail = (event) => {
      if (event.detail?._id) setSelectedEmployee(event.detail);
    };

    window.addEventListener("user:open-detail", openUserDetail);
    return () => window.removeEventListener("user:open-detail", openUserDetail);
  }, []);

  useEffect(() => {
    let active = true;
    const loadPermissions = () => getMyPermissions()
      .then((response) => { if (active) setPermissions(response.data?.data?.permissions || []); })
      .catch(() => { if (active) setPermissions([]); });
    void loadPermissions();
    const unsubscribe = onSystemPermissionsChanged(loadPermissions);
    return () => { active = false; unsubscribe(); };
  }, [user?._id, user?.role]);

  useEffect(() => {
    let active = true;
    getSystemStatus()
      .then((response) => {
        const nextFeatures = response.data?.data?.features || {};
        queryClient.setQueryData(["system", "features"], nextFeatures);
        if (active) setFeatures((current) => ({ ...current, ...nextFeatures }));
      })
      .catch(() => {});

    const unsubscribe = onSystemFeaturesChanged(({ features: nextFeatures } = {}) => {
      if (nextFeatures) queryClient.setQueryData(["system", "features"], nextFeatures);
      if (active && nextFeatures) setFeatures((current) => ({ ...current, ...nextFeatures }));
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // ===================================================
  // NOTIFICATION
  // ===================================================

  const [notificationApi, notificationContextHolder] =
    notification.useNotification();

  // ===================================================
  // MENU
  // ===================================================

  const menuItems = useMemo(() => {
    const can = (permission) => permissions.includes(permission);
    const items = [
      {
        key: "/dashboard",
        label: "Trang chủ",
        shortLabel: "Trang chủ",
        icon: <AppstoreOutlined />,
      },

      ...(can("feedback.read") ? [{
        key: "/feedback",
        label: "Feedback",
        shortLabel: "Feedback",
        icon: <CommentOutlined />,
      }] : []),
      ...(features.cfs ? [{
        key: "/cfs",
        label: "Yakiuo CFS",
        shortLabel: "CFS",
        icon: <CoffeeOutlined />,
      }] : []),

      {
        key: "/todos",
        label: "Todo List",
        shortLabel: "Todo",
        icon: <CheckSquareOutlined />,
      },
      ...(can("inventory.read") ? [{
        key: "/inventory",
        label: "Kiểm kê dụng cụ",
        shortLabel: "Dụng cụ",
        icon: <ToolOutlined />,
      }] : []),
    ];

    if (features.caro && ["admin", "employee", "premium"].includes(user?.role)) {
      items.push({
        key: "/caro",
        label: "Cờ caro",
        shortLabel: "Caro",
        icon: <TrophyOutlined />,
      });
    }
    if (features.chess && ["admin", "employee", "premium"].includes(user?.role)) {
      items.push({
        key: "/chess",
        label: "Cờ vua",
        shortLabel: "Cờ vua",
        icon: <CrownOutlined />,
      });
    }

    // Mọi tài khoản đã đăng nhập đều có thể xem hồ sơ nhân viên.
    if (can("users.read")) items.splice(1, 0, {
      key: "/users",
      label: "Nhân viên",
      shortLabel: "Nhân viên",
      icon: <TeamOutlined />,
    });

    // Chỉ admin và manager có quyền quản lý thông báo.
    if (can("notifications.read")) {
      items.push({
        key: "/notifications",
        label: user?.role === "admin" ? "Quản trị hệ thống" : "Thông báo",
        shortLabel: user?.role === "admin" ? "Quản trị" : "Thông báo",
        icon: <BellOutlined />,
      });
    }

    if (user?.role === "admin") {
      items.push({ key: "/admin/user-activity", label: "Lịch sử người dùng", shortLabel: "Lịch sử", icon: <HistoryOutlined /> });
      items.push({ key: "/admin/late-feedbacks", label: "Feedback cần rà soát", shortLabel: "Rà soát", icon: <WarningOutlined /> });
    }

    return items;
  }, [features.caro, features.chess, features.cfs, permissions, user?.role]);

  // ===================================================
  // MOBILE MENU
  // ===================================================

  const mobileMenuItems = useMemo(() => {
    // Các trang quản trị (như Nhân viên) nằm trong menu tài khoản trên header
    // để taskbar điện thoại luôn gọn và dễ bấm.
    const keys = ["/dashboard", ...(permissions.includes("feedback.read") ? ["/feedback"] : []), ...(features.cfs ? ["/cfs"] : []), "/todos", ...(permissions.includes("inventory.read") ? ["/inventory"] : [])];

    if (features.caro && ["admin", "employee", "premium"].includes(user?.role)) keys.push("/caro");
    if (features.chess && ["admin", "employee", "premium"].includes(user?.role)) keys.push("/chess");

    if (permissions.includes("notifications.read")) {
      keys.push("/notifications");
    }
    if (user?.role === "admin") keys.push("/admin/late-feedbacks");

    return keys
      .map((key) => menuItems.find((item) => item.key === key))
      .filter(Boolean);
  }, [features.caro, features.chess, features.cfs, menuItems, permissions, user?.role]);

  // ===================================================
  // NAVIGATION
  // ===================================================

  const handleNavigate = useCallback(
    (path) => {
      navigate(path);
    },
    [navigate],
  );

  // ===================================================
  // LOGOUT
  // ===================================================

  const handleLogout = useCallback(async () => {
    try {
      console.log("🚪 LOGOUT USER:", user?._id);

      await logout();

      message.success("Bạn đã đăng xuất an toàn");

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error("❌ Logout error:", error);

      message.error("Đăng xuất thất bại");
    }
  }, [logout, navigate, user]);

  // ===================================================
  // NOTIFICATION POPUP
  // ===================================================

  const showNotificationPopup = useCallback(
    (notificationItem) => {
      if (!notificationItem?._id) {
        return;
      }

      const title = notificationItem.title || "Thông báo mới";

      const content = notificationItem.content || "";
      const senderName = notificationItem.createdBy?.fullName || notificationItem.createdBy?.username || "Hệ thống Yakiuo";
      const typeConfig = getNotificationTypeConfig(notificationItem.type);

      notificationApi.open({
        message: (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                minWidth: 38,
                borderRadius: 12,
                background: typeConfig.background,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BellOutlined
                style={{
                  color: typeConfig.color,
                  fontSize: 18,
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                minWidth: 0,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: typeConfig.color,
                  textTransform: "uppercase",
                }}
              >
                {typeConfig.label}
              </span>

              <span
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#172033",
                }}
              >
                {title}
              </span>
            </div>
          </div>
        ),

        description: (
          <div
            style={{
              marginTop: 10,
              marginLeft: 48,
              color: "#667085",
              fontSize: 13,
              lineHeight: 1.6,
              wordBreak: "break-word",
            }}
          >
            {content}
            <div style={{ marginTop: 6, color: "#475467", fontSize: 11, fontWeight: 600 }}>
              Gửi bởi: {senderName}
            </div>
          </div>
        ),

        placement: "topRight",

        duration: 5,

        closeIcon: (
          <span
            style={{
              color: "#98A2B3",
            }}
          >
            ×
          </span>
        ),

        style: {
          width: 380,
          maxWidth: "calc(100vw - 24px)",
          marginRight: 12,
          padding: 16,
          borderRadius: 18,
          background: "#fff",
          border: "1px solid #E9EEF7",
          boxShadow: "0 18px 45px rgba(16,24,40,.14)",
        },
      });
    },
    [notificationApi],
  );

  // ===================================================
  // LOAD NOTIFICATIONS
  // ===================================================

  const loadNotifications = useCallback(
    async (showPopup = false, forcePopup = false) => {
      try {
        setNotificationLoading(true);

        // Request a bounded list so the API also returns its authoritative
        // total; otherwise total is null and the badge can silently fall back.
        const response = await getNotifications({ limit: 50 });
        const payload = response?.data?.data ?? {};
        const data = payload.notifications || [];

        const list = Array.isArray(data) ? data : [];

        setNotifications(list);
        setExpandedNotificationIds(new Set());
        setNotificationCount(
          Number.isFinite(Number(payload.total))
            ? Number(payload.total)
            : list.length,
        );

        if (!showPopup || list.length === 0) {
          return;
        }

        // Ưu tiên thông báo Quan trọng (type: error) mới nhất. Nếu chưa có
        // thông báo quan trọng thì mới dùng thông báo mới nhất nói chung.
        const latest =
          list.find((notificationItem) => notificationItem.type === "error") ||
          list[0];

        if (!latest?._id) {
          return;
        }

        let shownIds = [];

        try {
          shownIds = JSON.parse(
            localStorage.getItem(`shownNotificationIds:${user._id}`) || "[]",
          );

          if (!Array.isArray(shownIds)) {
            shownIds = [];
          }
        } catch {
          shownIds = [];
        }

        if (!forcePopup && shownIds.includes(latest._id)) {
          return;
        }

        localStorage.setItem(
          `shownNotificationIds:${user._id}`,
          JSON.stringify([latest._id, ...shownIds].slice(0, 50)),
        );

        showNotificationPopup(latest);
      } catch (error) {
        console.error("❌ Load notifications error:", error);

        setNotifications([]);
        setNotificationCount(0);
      } finally {
        setNotificationLoading(false);
      }
    },
    [showNotificationPopup, user?._id],
  );

  // ===================================================
  // NOTIFICATION POLLING
  // ===================================================

  useEffect(() => {
    if (!user?._id) {
      setNotifications([]);
      setNotificationCount(0);
      lastNotificationAccountRef.current = null;

      return;
    }

    // Khi vừa đăng nhập hoặc chuyển sang tài khoản khác, luôn mở thông báo
    // ưu tiên để từng tài khoản đều nhận được thông báo quan trọng gần nhất.
    const isAccountLogin = lastNotificationAccountRef.current !== user._id;
    lastNotificationAccountRef.current = user._id;

    loadNotifications(isAccountLogin, isAccountLogin);

    const refreshNotifications = () => {
      if (!document.hidden) {
        loadNotifications(true);
      }
    };

    const interval = setInterval(refreshNotifications, 60000);

    document.addEventListener("visibilitychange", refreshNotifications);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshNotifications);
    };
  }, [user?._id, loadNotifications]);
  useEffect(() => {
    const unsubscribeChanged = onSystemNotificationChanged(({ action } = {}) => {
      loadNotifications(action === "created");
    });

    // If a notification was posted during a temporary disconnect, reload only
    // the notification panel as soon as this socket reconnects.
    const unsubscribeConnected = onSocketConnected(() => {
      if (user?._id) loadNotifications(false);
    });

    return () => {
      unsubscribeChanged();
      unsubscribeConnected();
    };
  }, [loadNotifications, user?._id]);

  // ===================================================
  // RESPONSIVE
  // ===================================================

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 599px)");
    const tabletQuery = window.matchMedia("(min-width: 600px) and (max-width: 1179px)");

    const handleChange = (event) => {
      setIsMobile(event.matches);

      if (!event.matches) {
        setCollapsed(false);
      }
    };

    const updateTablet = () => setIsTablet(tabletQuery.matches);
    setIsMobile(mediaQuery.matches);
    updateTablet();

    mediaQuery.addEventListener("change", handleChange);
    tabletQuery.addEventListener("change", updateTablet);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
      tabletQuery.removeEventListener("change", updateTablet);
    };
  }, []);

  // ===================================================
  // NOTIFICATION DATA
  // ===================================================

  // ===================================================
  // NOTIFICATION CONTENT
  // ===================================================

  const notificationContent = (
    <div
      className="erp-notification-panel"
      style={{
        width: "min(360px, calc(100vw - 56px))",
      }}
    >
      <div
        className="erp-notification-panel-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: 12,
          borderBottom: "1px solid #f1f5f9",
        }}
      >
        <div>
          <div
            className="erp-notification-panel-title"
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "#0f172a",
            }}
          >
            Thông báo
          </div>

          <div
            className="erp-notification-panel-subtitle"
            style={{
              fontSize: 12,
              color: "#94a3b8",
              marginTop: 2,
            }}
          >
            {notificationCount
              ? `${notificationCount} thông báo`
              : "Không có thông báo mới"}
          </div>
        </div>

        <BellOutlined
          className="erp-notification-panel-icon"
          style={{
            fontSize: 18,
            color: "#64748b",
          }}
        />
      </div>

      {notificationLoading && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: 30,
          }}
        >
          <HamsterLoader size="sm" />
        </div>
      )}

      {!notificationLoading && notifications.length === 0 && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Chưa có thông báo"
          style={{
            margin: "25px 0",
          }}
        />
      )}

      {!notificationLoading && notifications.length > 0 && (
        <div
          className="erp-notification-list"
          style={{
            maxHeight: "min(520px, calc(100dvh - 180px))",
            overflowY: "auto",
          }}
        >
          {notifications.map((item) => {
            const typeConfig = getNotificationTypeConfig(item.type);
            const senderName = item.createdBy?.fullName || item.createdBy?.username || "Hệ thống Yakiuo";
            const isExpanded = expandedNotificationIds.has(item._id);
            const hasLongContent = (item.content || "").trim().length > 100;
            const content = (item.content || "").trim();
            const collapsedContent = content.length > 100
              ? `${content.slice(0, 100).trimEnd()}...`
              : content;

            return (
                <div
                  key={item._id}
                  className="erp-notification-panel-item"
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: "12px 8px",
                    borderRadius: 8,
                  }}
                >
              <div
                style={{
                  width: 36,
                  height: 36,
                  minWidth: 36,
                  borderRadius: "50%",
                  background: typeConfig.background,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <UserAvatar
                  user={item.createdBy}
                  size={36}
                  openDetail={false}
                >
                  {senderName.charAt(0).toUpperCase()}
                </UserAvatar>
              </div>

              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <div
                  className="erp-notification-panel-item-title"
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "#1e293b",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.title || "Thông báo"}
                </div>

                <div
                  className="erp-notification-panel-item-content"
                  style={{
                    fontSize: 12,
                    color: "#64748b",
                    marginTop: 4,
                    display: "block",
                    overflowWrap: "anywhere",
                  }}
                >
                  {isExpanded ? content : collapsedContent}
                  {hasLongContent && (
                  <button
                    type="button"
                    className="erp-notification-show-more erp-notification-show-more--inline"
                    onClick={() => setExpandedNotificationIds((current) => {
                      const next = new Set(current);
                      if (next.has(item._id)) next.delete(item._id);
                      else next.add(item._id);
                      return next;
                    })}
                  >
                    {isExpanded ? "Thu gọn" : "Xem thêm"}
                  </button>
                  )}
                </div>

                <div className="erp-notification-panel-item-sender" style={{ marginTop: 6, color: "#475467", fontSize: 11 }}>
                  Gửi bởi: <strong>{senderName}</strong>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 6 }}>
                  <span
                    style={{
                      padding: "2px 6px",
                      borderRadius: 999,
                      background: typeConfig.background,
                      color: typeConfig.color,
                      fontSize: 10,
                      fontWeight: 600,
                      lineHeight: 1.3,
                    }}
                  >
                    {typeConfig.label}
                  </span>
                  <span className="erp-notification-panel-item-time" style={{ fontSize: 11, color: "#94a3b8" }}>
                  {item.createdAt
                    ? dayjs(item.createdAt).format("DD/MM/YYYY HH:mm")
                    : ""}
                  </span>
                </div>
              </div>
                </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // ===================================================
  // USER MENU
  // ===================================================

  const userMenu = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "Tài khoản của tôi",
    },

    ...(["admin", "employee"].includes(user?.role) ? [{
      key: "users",
      icon: <TeamOutlined />,
      label: "Danh sách nhân viên",
    }] : []),

    {
      type: "divider",
    },

    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: "Đăng xuất",
    },
  ];

  // ===================================================
  // SIDEBAR
  // ===================================================

  const renderNav = () => (
    <DesktopSidebar
      collapsed={isTablet || collapsed}
      items={menuItems}
      pathname={location.pathname}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    />
  );

  // ===================================================
  // MOBILE TASKBAR
  // ===================================================

  const renderMobileTaskbar = () => {
    if (!isMobile) {
      return null;
    }

    return (
      <MobileTaskbar
        items={mobileMenuItems}
        pathname={location.pathname}
        onNavigate={handleNavigate}
      />
    );
  };

  // ===================================================
  // RENDER
  // ===================================================

  if (selectedEmployee) {
    return <EmployeeDetail user={selectedEmployee} onBack={() => setSelectedEmployee(null)} />;
  }

  return (
    <>
      {notificationContextHolder}

      <AntLayout
        className="erp-shell"
        style={{
          width: "100%",
          height: "100dvh",
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        {/* =============================================
            SIDEBAR
        ============================================= */}

        <Sider
          className="erp-sider"
          collapsed={isTablet || collapsed}
          collapsedWidth={76}
          width={264}
          trigger={null}
          style={{
            height: "100dvh",
            maxHeight: "100dvh",
            overflow: "hidden",
          }}
        >
          {renderNav()}
        </Sider>

        {renderMobileTaskbar()}

        {/* =============================================
            WORKSPACE
        ============================================= */}

        <AntLayout
          className="erp-workspace"
          style={{
            flex: "1 1 auto",
            minWidth: 0,
            minHeight: 0,
            height: "100dvh",
            overflow: "hidden",
          }}
        >
          {/* ===========================================
              HEADER
          =========================================== */}

          <Header
            className="erp-header"
            style={{
              position: "relative",
              zIndex: 100,
              flex: "0 0 64px",
              height: 64,
              minHeight: 64,
              lineHeight: "64px",
              padding: 0,
            }}
          >
            <Space size={12}>
              {isTablet && (
                <>
                  <Button type="text" className="erp-menu-button" aria-label="Mở thanh điều hướng" icon={<MenuUnfoldOutlined />} onClick={() => setTabletMenuOpen(true)} />
                  <Drawer title="Điều hướng" placement="left" open={tabletMenuOpen} onClose={() => setTabletMenuOpen(false)} width={280} styles={{ body: { padding: 0 } }}>
                    <DesktopSidebar collapsed={false} items={menuItems} pathname={location.pathname} onNavigate={(path) => { setTabletMenuOpen(false); handleNavigate(path); }} onLogout={handleLogout} />
                  </Drawer>
                </>
              )}
              {!isMobile && !isTablet && (
                <Button
                  type="text"
                  className="erp-menu-button"
                  aria-label={collapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
                  icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() => setCollapsed((value) => !value)}
                />
              )}

              {isMobile && (
                <button
                  type="button"
                  className="erp-mobile-home-logo"
                  aria-label="Về trang Dashboard"
                  onClick={() => navigate("/dashboard")}
                >
                  <img src="/brand-logo.png" alt="Yakiuo Ishikawa" />
                </button>
              )}

            </Space>

            {/* =========================================
                RIGHT
            ========================================= */}

            <Space size={16}>
              <ThemeToggle isDark={isDark} onChange={toggleTheme} />

              <Tooltip title="Tải lại trang">
                <Button
                  type="text"
                  className="erp-menu-button"
                  aria-label="Tải lại trang"
                  icon={<ReloadOutlined />}
                  onClick={() => window.location.reload()}
                />
              </Tooltip>

              {/* =======================================
                  NOTIFICATION
              ======================================= */}

              {isMobile ? (
                <>
                  <Badge count={notificationCount} overflowCount={99} size="small" offset={[-4, 4]}>
                    <Button
                      type="text"
                      className="erp-menu-button"
                      aria-label="Mở thông báo"
                      icon={<BellOutlined />}
                      onClick={() => setNotificationDrawerOpen(true)}
                    />
                  </Badge>

                  <Drawer
                    title="Thông báo"
                    placement="bottom"
                    height="min(78dvh, 680px)"
                    open={notificationDrawerOpen}
                    onClose={() => setNotificationDrawerOpen(false)}
                    className="erp-mobile-notification-drawer"
                  >
                    {notificationContent}
                  </Drawer>
                </>
              ) : (
                <Popover
                  trigger="click"
                  placement="bottomRight"
                  arrow={false}
                  content={notificationContent}
                  classNames={{ root: "erp-notification-popover" }}
                  styles={{ root: { maxWidth: "calc(100vw - 24px)" } }}
                >
                  <Badge count={notificationCount} overflowCount={99} size="small" offset={[-4, 4]}>
                    <Button type="text" className="erp-menu-button" aria-label="Mở thông báo" icon={<BellOutlined />} />
                  </Badge>
                </Popover>
              )}

              {/* =======================================
                  USER
              ======================================= */}

              <Dropdown
                placement="bottomRight"
                menu={{
                  items: userMenu,

                  onClick: ({ key }) => {
                    if (key === "profile") {
                      navigate("/profile");
                    }

                    if (key === "users") {
                      navigate("/users");
                    }

                    if (key === "logout") {
                      handleLogout();
                    }
                  },
                }}
              >
                <button type="button" className="erp-user-menu">
                  <UserAvatar
                    className="erp-avatar"
                    user={user}
                    openDetail={false}
                    icon={!user?.avatar && <UserOutlined />}
                  >
                    {!user?.avatar &&
                      (user?.fullName?.charAt(0) || "Y").toUpperCase()}
                  </UserAvatar>

                  <span className="erp-user-copy">
                    <strong>{user?.fullName || "Người dùng"}</strong>

                    <small>
                      {user?.role === "admin"
                        ? "Quản trị viên"
                        : user?.role === "manager"
                          ? "Quản lý"
                          : "Nhân viên"}
                    </small>
                  </span>
                </button>
              </Dropdown>
            </Space>
          </Header>

          {/* ===========================================
              CONTENT
          =========================================== */}

          <Content
            className="erp-content"
            style={{
              flex: "1 1 auto",
              minHeight: 0,
              minWidth: 0,
              overflowY: "auto",
              overflowX: "hidden",
              WebkitOverflowScrolling: "touch",
              paddingBottom:
                isMobile
                  ? "calc(var(--erp-mobile-taskbar-height) + 12px + env(safe-area-inset-bottom))"
                  : 0,
            }}
          >
            <motion.main
              className="erp-page"
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.24,
              }}
              style={{
                minWidth: 0,

                minHeight: "100%",
              }}
            >
              <Outlet />
            </motion.main>

            <footer className="erp-footer">
                <div className="erp-footer-left">
                  <div className="erp-footer-brand">
                    <img className="erp-footer-mark" src="/brand-logo.png" alt="Yakiuo Ishikawa" />

                    <div>
                      <strong>YAKIUO ISHIKAWA</strong>

                      <span>ERP WORKSPACE</span>
                    </div>
                  </div>
                </div>

                <div className="erp-footer-center">
                  <span className="erp-footer-dot" />

                  <span>
                    Developed by <strong>My</strong>
                  </span>
                </div>

                <div className="erp-footer-right">
                  <span>© {new Date().getFullYear()}</span>

                  <span className="erp-footer-divider" />

                  <span>v1.0.0</span>
                </div>
            </footer>
          </Content>
        </AntLayout>
      </AntLayout>
    </>
  );
};

export default Layout;
