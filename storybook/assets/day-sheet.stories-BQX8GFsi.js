import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./day-sheet-CxafkRDu.js";function s(e){let[t,n]=(0,l.useState)(!1);return(0,u.jsxs)(`main`,{className:`p-4`,children:[(0,u.jsx)(`button`,{type:`button`,className:`rounded-lg border p-3`,onClick:()=>n(!0),children:`Open the day`}),(0,u.jsx)(o,{...e,isOpen:t,onOpenChange:n})]})}function c(e){let[t,n]=(0,l.useState)(null),r=t===`assumed`?{state:`assumed-period`,assumedStart:`2026-12-03`,date:`2026-12-04`}:{state:`likely-period`,assumedStart:null,date:`2026-12-27`};return(0,u.jsxs)(`main`,{className:`flex gap-2 p-4`,children:[(0,u.jsx)(`button`,{type:`button`,className:`rounded-lg border p-3`,onClick:()=>n(`assumed`),children:`Open the assumed day`}),(0,u.jsx)(`button`,{type:`button`,className:`rounded-lg border p-3`,onClick:()=>n(`future`),children:`Open the future day`}),(0,u.jsx)(o,{...e,...r,isOpen:t!==null,onOpenChange:e=>{e||n(null)}})]})}var l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),l=r(),a(),u=i(),t(),{expect:d,fn:f,userEvent:p,waitFor:m,within:h}=__STORYBOOK_MODULE_TEST__,g={title:`Calendar/DaySheet`,component:o,parameters:{layout:`fullscreen`},args:{isOpen:!1,onOpenChange:f(),date:`2026-12-03`,today:`2026-12-09`,state:`none`,entry:void 0,assumedStart:null,startsHere:!1,onLog:f(),onRemove:f(),onConfirmStart:f(),onNotStarted:f()},argTypes:{state:{control:`select`,options:[`none`,`logged-period`,`assumed-period`,`likely-period`,`possible-period`,`less-likely-period`,`fertile-likely`,`fertile-possible`]},date:{control:`text`}},render:e=>(0,u.jsx)(s,{...e})},_=async e=>(await p.click(h(e).getByRole(`button`,{name:`Open the day`})),h(document.body)),v={args:{state:`logged-period`,entry:{date:`2026-12-03`,flow:`medium`,startOverride:`start`},startsHere:!0},play:async({canvasElement:e,args:t})=>{let n=await _(e);await m(()=>d(n.getByRole(`dialog`,{name:`Thursday, December 3`})).toBeVisible()),await d(n.getByText(`Period, logged`)).toBeVisible(),await d(n.getByText(/Medium flow · first day of a period/)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Change this day`})),await d(t.onLog).toHaveBeenCalledTimes(1),await p.click(n.getByRole(`button`,{name:`Remove this log`})),await d(t.onRemove).toHaveBeenCalledTimes(1)}},y={render:e=>(0,u.jsx)(c,{...e}),play:async({canvasElement:e,args:t})=>{let n=h(e);await p.click(n.getByRole(`button`,{name:`Open the assumed day`}));let r=h(document.body);await m(()=>d(r.getByText(`Did your period start on Thursday, December 3?`)).toBeVisible()),await d(r.queryByRole(`button`,{name:`Log this day`})).toBeNull(),await p.click(r.getByRole(`button`,{name:`Not yet`})),await d(t.onNotStarted).toHaveBeenCalledWith(`2026-12-03`),await m(()=>d(r.queryByRole(`dialog`)).toBeNull()),await p.click(n.getByRole(`button`,{name:`Open the future day`})),await m(()=>d(r.getByText(`Period, likely`)).toBeVisible()),await d(r.getByText(/has not happened yet/)).toBeVisible(),await d(r.queryByRole(`button`,{name:`Log this day`})).toBeNull()}},b=[`Default`,`Variants`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    state: "logged-period",
    entry: { date: "2026-12-03", flow: "medium", startOverride: "start" },
    startsHere: true,
  },
  play: async ({ canvasElement, args }) => {
    const sheet = await open(canvasElement);
    await waitFor(() =>
      expect(sheet.getByRole("dialog", { name: "Thursday, December 3" })).toBeVisible(),
    );
    await expect(sheet.getByText("Period, logged")).toBeVisible();
    await expect(sheet.getByText(/Medium flow · first day of a period/)).toBeVisible();
    await userEvent.click(sheet.getByRole("button", { name: "Change this day" }));
    await expect(args.onLog).toHaveBeenCalledTimes(1);
    await userEvent.click(sheet.getByRole("button", { name: "Remove this log" }));
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
  },
}`,...v.parameters?.docs?.source},description:{story:`A day with a logged period can be changed or removed. Try the controls: an assumed day asks whether the
period started, with three plain answers and no log or remove buttons, and a day that has not happened yet
can be read but not logged. Removing closes the sheet.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: (args) => <VariantsDemo {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open the assumed day" }));
    const sheet = within(document.body);
    await waitFor(() =>
      expect(sheet.getByText("Did your period start on Thursday, December 3?")).toBeVisible(),
    );
    await expect(sheet.queryByRole("button", { name: "Log this day" })).toBeNull();
    await userEvent.click(sheet.getByRole("button", { name: "Not yet" }));
    await expect(args.onNotStarted).toHaveBeenCalledWith("2026-12-03");

    await waitFor(() => expect(sheet.queryByRole("dialog")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Open the future day" }));
    await waitFor(() => expect(sheet.getByText("Period, likely")).toBeVisible());
    await expect(sheet.getByText(/has not happened yet/)).toBeVisible();
    await expect(sheet.queryByRole("button", { name: "Log this day" })).toBeNull();
  },
}`,...y.parameters?.docs?.source},description:{story:`The other kinds of day: the question for an assumed period, and a day that has not happened yet.`,...y.parameters?.docs?.description}}}})))()}x();export{v as Default,y as Variants,b as __namedExportsOrder,g as default};