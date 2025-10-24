

// export default apiConfig
export const baseURL = process.env.NODE_ENV === 'development' 
   ? 'http://localhost:38087/admin' 
   : 'https://locahost:38087/admin'
  
// 域名：gudianzhuyi.com
// 测试环境：api-test.gudianzhuyi.com
// 备案通过后使用 HTTPS，备案前继续用 IP
   
// 重要：
// 1. 生产环境必须用 HTTPS（不是 HTTP）
// 2. 域名必须已备案通过
// 3. 必须在微信公众平台配置服务器域名白名单