CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(20) NOT NULL UNIQUE COMMENT '登录名，3-20 位',
  password VARCHAR(100) NOT NULL COMMENT 'bcrypt 哈希',
  createAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updateAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户账号';

CREATE TABLE IF NOT EXISTS family (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(30) NOT NULL COMMENT '家庭名称',
  invite_code VARCHAR(8) NOT NULL COMMENT '邀请码，6 位大写字母数字',
  user_id BIGINT UNSIGNED NOT NULL COMMENT '创建者 user id',
  createAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updateAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_invite_code (invite_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家庭';

CREATE TABLE IF NOT EXISTS family_member (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  family_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  role ENUM('admin', 'member') NOT NULL DEFAULT 'member',
  createAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updateAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_family_user (family_id, user_id),
  UNIQUE KEY uk_user (user_id) COMMENT '第一期：一个用户只属于一个家庭'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家庭成员';

/* ---------------------------------- 以下未确认 --------------------------------- */


CREATE TABLE IF NOT EXISTS dish (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(30) NOT NULL,
  category VARCHAR(20) NOT NULL DEFAULT '家常菜' COMMENT '家常菜/素菜/汤/主食…',
  minutes INT NOT NULL DEFAULT 30 COMMENT '烹饪时长（分钟）',
  difficulty ENUM('简单', '中等', '困难') NOT NULL DEFAULT '简单',
  steps JSON NOT NULL COMMENT '步骤字符串数组',
  status ENUM('online', 'offline') NOT NULL DEFAULT 'online' COMMENT '管理端上下架',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='全局菜谱库';

CREATE TABLE IF NOT EXISTS dish_ingredient (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dish_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(30) NOT NULL COMMENT '食材名',
  amount VARCHAR(30) NOT NULL DEFAULT '适量',
  KEY idx_dish (dish_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜谱用料';

CREATE TABLE IF NOT EXISTS fridge_tag (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  family_id BIGINT UNSIGNED NOT NULL,
  group_name VARCHAR(20) NOT NULL COMMENT '分组：肉蛋/蔬菜/调料干货…',
  name VARCHAR(50) NOT NULL COMMENT '食材描述，如：鸡蛋 8 个',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_family_name (family_id, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家庭冰箱食材池';

CREATE TABLE IF NOT EXISTS shopping_item (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  family_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(60) NOT NULL,
  group_name VARCHAR(20) NOT NULL DEFAULT '其他' COMMENT '同 fridge_tag 分组口径',
  from_text VARCHAR(60) NOT NULL DEFAULT '手动添加' COMMENT '来源描述：手动添加 / 来自：xxx',
  dish_id BIGINT UNSIGNED NULL COMMENT '来源菜谱 id，可空',
  owner_id BIGINT UNSIGNED NOT NULL COMMENT '创建人 user id',
  done TINYINT(1) NOT NULL DEFAULT 0,
  version INT NOT NULL DEFAULT 1 COMMENT '乐观锁版本号，并发更新冲突返回 409',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  done_at TIMESTAMP NULL,
  KEY idx_family (family_id, done)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家庭采购清单';

CREATE TABLE IF NOT EXISTS express_record (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  family_id BIGINT UNSIGNED NOT NULL,
  creator_id BIGINT UNSIGNED NOT NULL COMMENT '录入人 user id',
  code VARCHAR(20) NOT NULL COMMENT '取件码',
  location VARCHAR(100) NOT NULL DEFAULT '' COMMENT '驿站/货柜位置',
  carrier VARCHAR(20) NOT NULL DEFAULT '' COMMENT '快递公司',
  source ENUM('ocr', 'paste') NOT NULL DEFAULT 'paste',
  status ENUM('ok', 'needs_review') NOT NULL DEFAULT 'ok' COMMENT 'needs_review 必须核对后才能标记完成',
  raw_text TEXT NULL COMMENT '粘贴/OCR 原始文本',
  image_path VARCHAR(255) NULL COMMENT 'OCR 原图保存路径',
  taken TINYINT(1) NOT NULL DEFAULT 0,
  taken_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_family (family_id, taken, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='快递记录';

CREATE TABLE IF NOT EXISTS calendar_event (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  family_id BIGINT UNSIGNED NOT NULL,
  creator_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(60) NOT NULL,
  event_date DATE NOT NULL,
  time_str VARCHAR(20) NULL COMMENT '时间段文本：18:00 / 上午，空为全天',
  assignee_id BIGINT UNSIGNED NULL COMMENT '指派成员 user id，空为全家',
  type ENUM('聚餐', '孩子', '家务', '医疗', '出行', '其他') NOT NULL DEFAULT '其他',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_family_date (family_id, event_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='家庭日历事件';

CREATE TABLE IF NOT EXISTS operation_log (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  action VARCHAR(40) NOT NULL COMMENT '动作标识，如 express.confirm / family.reset_code',
  detail VARCHAR(255) NOT NULL DEFAULT '' COMMENT '脱敏后的摘要',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_user (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='写操作日志（管理端用，写接口暂不落）';
