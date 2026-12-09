/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // taktični prikaz je ločena statična različica v public/takticno
  async rewrites() {
    return [{ source: '/takticno', destination: '/takticno/index.html' }];
  },
};
export default nextConfig;
