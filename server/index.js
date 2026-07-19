import express from "express";
import cors from "cors";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "date-invite-secret-key-2026";

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// 请求日志（排查用）
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// 确保 data 目录存在
const dataDir = path.join(__dirname, "../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "db.json");
const adapter = new JSONFile(dbPath);
const defaultData = { users: [], appointments: [] };
const db = new Low(adapter, defaultData);

await db.read();
// 兼容旧数据：确保 users 字段存在
if (!db.data.users) db.data.users = [];
if (!db.data.appointments) db.data.appointments = [];
await db.write();

/** 生成6位邀请码（大写字母+数字） */
function generateInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/** JWT 认证中间件 */
function auth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    return res.status(401).json({ success: false, error: "请先登录" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, error: "登录已过期，请重新登录" });
  }
}

/** 仅二级权限（admin）可访问 */
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ success: false, error: "无权限访问" });
  }
  next();
}

// ============ 认证相关 ============

/** 注册：role=user(一级/小程序) 或 role=admin(二级/后台) */
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, password, role, inviteCode } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: "用户名和密码不能为空" });
    }
    if (username.length < 2 || username.length > 20) {
      return res.status(400).json({ success: false, error: "用户名长度2-20位" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: "密码至少6位" });
    }
    if (role !== "user" && role !== "admin") {
      return res.status(400).json({ success: false, error: "角色类型错误" });
    }

    await db.read();
    // 检查用户名是否已存在
    const exist = db.data.users.find((u) => u.username === username);
    if (exist) {
      return res.status(400).json({ success: false, error: "用户名已被注册" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: nanoid(8),
      username,
      password: hashedPassword,
      role,
      inviteCode: role === "admin" ? generateInviteCode() : null,
      boundAdminId: null, // user绑定的admin id
      boundUserIds: [], // admin绑定的user id列表
      createdAt: new Date().toISOString(),
    };

    // 如果是user注册且提供了邀请码，进行绑定
    if (role === "user" && inviteCode) {
      const admin = db.data.users.find(
        (u) => u.role === "admin" && u.inviteCode === inviteCode.toUpperCase(),
      );
      if (!admin) {
        return res.status(400).json({ success: false, error: "邀请码无效" });
      }
      user.boundAdminId = admin.id;
      if (!admin.boundUserIds) admin.boundUserIds = [];
      admin.boundUserIds.push(user.id);
    }

    db.data.users.push(user);
    await db.write();

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        inviteCode: user.inviteCode,
        boundAdminId: user.boundAdminId,
        boundUserIds: user.boundUserIds,
      },
    });
  } catch (error) {
    console.error("注册失败:", error);
    res.status(500).json({ success: false, error: "注册失败" });
  }
});

/** 登录 */
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: "用户名和密码不能为空" });
    }

    await db.read();
    const user = db.data.users.find((u) => u.username === username);
    if (!user) {
      return res.status(400).json({ success: false, error: "用户名或密码错误" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(400).json({ success: false, error: "用户名或密码错误" });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        inviteCode: user.inviteCode,
        boundAdminId: user.boundAdminId,
        boundUserIds: user.boundUserIds || [],
      },
    });
  } catch (error) {
    console.error("登录失败:", error);
    res.status(500).json({ success: false, error: "登录失败" });
  }
});

/** 获取当前用户信息 */
app.get("/api/auth/me", auth, async (req, res) => {
  try {
    await db.read();
    const user = db.data.users.find((u) => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "用户不存在" });
    }
    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        inviteCode: user.inviteCode,
        boundAdminId: user.boundAdminId,
        boundUserIds: user.boundUserIds || [],
      },
    });
  } catch (error) {
    console.error("获取用户信息失败:", error);
    res.status(500).json({ success: false, error: "获取失败" });
  }
});

// ============ 绑定相关 ============

/** 一级账号通过邀请码绑定二级账号（支持已绑定的user换绑） */
app.post("/api/bind/withCode", auth, async (req, res) => {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode) {
      return res.status(400).json({ success: false, error: "请输入邀请码" });
    }
    await db.read();
    const user = db.data.users.find((u) => u.id === req.user.id);
    if (!user || user.role !== "user") {
      return res.status(403).json({ success: false, error: "仅一级账号可绑定" });
    }

    const newAdmin = db.data.users.find(
      (u) => u.role === "admin" && u.inviteCode === inviteCode.toUpperCase(),
    );
    if (!newAdmin) {
      return res.status(400).json({ success: false, error: "邀请码无效" });
    }

    // 若已绑定且和目标admin相同，无需操作
    if (user.boundAdminId === newAdmin.id) {
      return res.json({
        success: true,
        message: "已绑定该账号，无需重复绑定",
        admin: { id: newAdmin.id, username: newAdmin.username },
      });
    }

    // 解除与旧admin的绑定关系
    if (user.boundAdminId) {
      const oldAdmin = db.data.users.find((u) => u.id === user.boundAdminId);
      if (oldAdmin && Array.isArray(oldAdmin.boundUserIds)) {
        oldAdmin.boundUserIds = oldAdmin.boundUserIds.filter((id) => id !== user.id);
      }
    }

    // 建立与新admin的绑定
    user.boundAdminId = newAdmin.id;
    if (!newAdmin.boundUserIds) newAdmin.boundUserIds = [];
    if (!newAdmin.boundUserIds.includes(user.id)) {
      newAdmin.boundUserIds.push(user.id);
    }
    await db.write();

    res.json({
      success: true,
      message: "绑定成功",
      admin: { id: newAdmin.id, username: newAdmin.username },
    });
  } catch (error) {
    console.error("绑定失败:", error);
    res.status(500).json({ success: false, error: "绑定失败" });
  }
});

/** admin获取绑定的user列表 */
app.get("/api/bind/users", auth, adminOnly, async (req, res) => {
  try {
    await db.read();
    const admin = db.data.users.find((u) => u.id === req.user.id);
    const userIds = admin.boundUserIds || [];
    const users = db.data.users
      .filter((u) => userIds.includes(u.id))
      .map((u) => ({ id: u.id, username: u.username, createdAt: u.createdAt }));
    res.json({ success: true, users });
  } catch (error) {
    console.error("获取绑定用户失败:", error);
    res.status(500).json({ success: false, error: "获取失败" });
  }
});

/** admin解绑某个user */
app.delete("/api/bind/users/:userId", auth, adminOnly, async (req, res) => {
  try {
    await db.read();
    const admin = db.data.users.find((u) => u.id === req.user.id);
    const userId = req.params.userId;
    admin.boundUserIds = (admin.boundUserIds || []).filter((id) => id !== userId);
    const user = db.data.users.find((u) => u.id === userId);
    if (user) user.boundAdminId = null;
    await db.write();
    res.json({ success: true });
  } catch (error) {
    console.error("解绑失败:", error);
    res.status(500).json({ success: false, error: "解绑失败" });
  }
});

// ============ 约会数据相关 ============

/** 提交约会数据（需登录，user角色） */
app.post("/api/appointments", auth, async (req, res) => {
  try {
    const {
      selectedTime,
      selectedFood,
      selectedLocation,
      customFoodText,
      customLocationText,
      mapLocation,
      customDateTime,
      foodImage,
    } = req.body;

    await db.read();
    const user = db.data.users.find((u) => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "用户不存在" });
    }

    const appointment = {
      id: nanoid(8),
      userId: user.id,
      username: user.username,
      selectedTime: selectedTime || null,
      selectedFood: selectedFood || null,
      selectedLocation: selectedLocation || null,
      customFoodText: customFoodText || "",
      customLocationText: customLocationText || "",
      mapLocation: mapLocation || null,
      customDateTime: customDateTime || null,
      foodImage: foodImage || null,
      createdAt: new Date().toISOString(),
    };

    db.data.appointments.unshift(appointment);
    await db.write();

    res.json({ success: true, id: appointment.id });
  } catch (error) {
    console.error("保存失败:", error);
    res.status(500).json({ success: false, error: "保存失败" });
  }
});

/** 获取约会数据：admin只能看到绑定user的数据，user只能看到自己的 */
app.get("/api/appointments", auth, async (req, res) => {
  try {
    await db.read();
    let list = db.data.appointments;
    if (req.user.role === "admin") {
      const admin = db.data.users.find((u) => u.id === req.user.id);
      const userIds = admin.boundUserIds || [];
      list = list.filter((a) => userIds.includes(a.userId));
    } else {
      list = list.filter((a) => a.userId === req.user.id);
    }
    res.json({ success: true, data: list });
  } catch (error) {
    console.error("获取失败:", error);
    res.status(500).json({ success: false, error: "获取失败" });
  }
});

app.get("/api/appointments/:id", auth, async (req, res) => {
  try {
    await db.read();
    const appointment = db.data.appointments.find((a) => a.id === req.params.id);
    if (!appointment) {
      res.status(404).json({ success: false, error: "未找到" });
      return;
    }
    // 权限校验
    if (req.user.role === "admin") {
      const admin = db.data.users.find((u) => u.id === req.user.id);
      if (!(admin.boundUserIds || []).includes(appointment.userId)) {
        res.status(403).json({ success: false, error: "无权限" });
        return;
      }
    } else if (appointment.userId !== req.user.id) {
      res.status(403).json({ success: false, error: "无权限" });
      return;
    }
    res.json({ success: true, data: appointment });
  } catch (error) {
    console.error("获取失败:", error);
    res.status(500).json({ success: false, error: "获取失败" });
  }
});

app.delete("/api/appointments/:id", auth, async (req, res) => {
  try {
    await db.read();
    const index = db.data.appointments.findIndex((a) => a.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ success: false, error: "未找到" });
      return;
    }
    const appointment = db.data.appointments[index];
    // 权限校验
    if (req.user.role === "admin") {
      const admin = db.data.users.find((u) => u.id === req.user.id);
      if (!(admin.boundUserIds || []).includes(appointment.userId)) {
        res.status(403).json({ success: false, error: "无权限" });
        return;
      }
    } else if (appointment.userId !== req.user.id) {
      res.status(403).json({ success: false, error: "无权限" });
      return;
    }
    db.data.appointments.splice(index, 1);
    await db.write();
    res.json({ success: true });
  } catch (error) {
    console.error("删除失败:", error);
    res.status(500).json({ success: false, error: "删除失败" });
  }
});

// ============ 静态资源 ============

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/admin.html"));
});

app.use(express.static(path.join(__dirname, "../dist")));

app.listen(PORT, () => {
  console.log(`后端服务运行在 http://localhost:${PORT}`);
  console.log(`后台管理页: http://localhost:${PORT}/admin`);
});
