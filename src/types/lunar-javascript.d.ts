// lunar-javascript 是纯 JS 包，没有自带类型声明，这里补一个最小的默认导出声明
declare module "lunar-javascript" {
  const lunarPkg: {
    Solar: {
      fromYmd(year: number, month: number, day: number): { getLunar(): unknown };
    };
  };
  export default lunarPkg;
}
