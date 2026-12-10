import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{i as a,n as o,o as s,t as c}from"./cycle-lengths-CAs5hxlA.js";var l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),l=r(),a(),o(),u=i(),t(),{expect:d,fn:f,userEvent:p,within:m}=__STORYBOOK_MODULE_TEST__,h=[{start:`2026-03-02`,length:28},{start:`2026-03-30`,length:30},{start:`2026-04-29`,length:27},{start:`2026-05-26`,length:33},{start:`2026-06-28`,length:29}],g={title:`Insights/CycleLengths`,component:c,args:{lengths:h,summary:s(h.map(e=>e.length)),asTable:!1,onAsTable:f()},render:function(e){let[t,n]=(0,l.useState)(e.asTable);return(0,u.jsx)(c,{...e,asTable:t,onAsTable:n})},decorators:[e=>(0,u.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,u.jsx)(e,{})})]},_={play:async({canvasElement:e})=>{let t=m(e);await d(t.getByText(/usually run about 29 days. The shortest was 27 days and the longest was 33 days/)).toBeVisible(),await d(m(t.getByRole(`list`,{name:`Length of each cycle`})).getAllByRole(`listitem`)).toHaveLength(5),await p.click(t.getByRole(`checkbox`,{name:`Show as a table`}));let n=t.getByRole(`table`,{name:`Length of each cycle`});await d(m(n).getAllByRole(`row`)).toHaveLength(6),await d(m(n).getByRole(`cell`,{name:`33`})).toBeVisible()}},v={args:{lengths:[],summary:null},play:async({canvasElement:e})=>{let t=m(e);await d(t.getByText(/Log the start of a few periods/)).toBeVisible(),await d(t.queryByRole(`checkbox`)).toBeNull()}},y=[`Default`,`Variants`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText(
        /usually run about 29 days. The shortest was 27 days and the longest was 33 days/,
      ),
    ).toBeVisible();
    await expect(
      within(canvas.getByRole("list", { name: "Length of each cycle" })).getAllByRole("listitem"),
    ).toHaveLength(5);

    await userEvent.click(canvas.getByRole("checkbox", { name: "Show as a table" }));
    const table = canvas.getByRole("table", { name: "Length of each cycle" });
    await expect(within(table).getAllByRole("row")).toHaveLength(6);
    await expect(within(table).getByRole("cell", { name: "33" })).toBeVisible();
  },
}`,..._.parameters?.docs?.source},description:{story:`The average and the extremes, one bar for each cycle, and a table with the same numbers.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: { lengths: [], summary: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Log the start of a few periods/)).toBeVisible();
    await expect(canvas.queryByRole("checkbox")).toBeNull();
  },
}`,...v.parameters?.docs?.source},description:{story:`Before there are two logged starts there is nothing to chart, and it says what to do.`,...v.parameters?.docs?.description}}}})))()}b();export{_ as Default,v as Variants,y as __namedExportsOrder,g as default};