# Cavoixanh Telegram Bot

Telegram bot ho tro tao lenh nap tien va rut tien qua API Cygate.

## Cau truc

```text
src/
  config/
    env.js
  handlers/
    botHandler.js
    rechargeHandler.js
    withdrawHandler.js
  services/
    apiClient.js
    rechargeApiClient.js
    telegramClient.js
    withdrawApiClient.js
  utils/
    botUtils.js
    formatters.js
  bot.js
index.js
```

## Cai dat

1. Tao file `.env` tu `.env.example`.
2. Dien `TELEGRAM_BOT_TOKEN`, `CYGATE_PARTNER_CODE`, `CYGATE_API_KEY`.
3. Chay bot:

```bash
npm start
```

## Lenh Telegram

```text
/naptien 100000
/ruttien 100000
/ruttien 100000 VCB 0123456789 NGUYEN VAN A
```

`/ruttien amount` se dung tai khoan ngan hang mac dinh trong `.env`.
