# nodejs + koa + mysql 模板

## 1. 生成公钥和私钥

私钥：`openssl genrsa -out private.key 2048`
公钥：`openssl rsa -in private.key -pubout -out public.key`
