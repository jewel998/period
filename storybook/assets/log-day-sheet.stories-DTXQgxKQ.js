import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./log-day-sheet-CYZ4Q7tr.js";function s(e){let[t,n]=(0,l.useState)(!1);return(0,u.jsxs)(`div`,{className:`p-6`,children:[(0,u.jsx)(`button`,{type:`button`,onClick:()=>n(!0),className:`min-h-11 rounded-lg px-4 ring-1 ring-primary`,children:`Log a day`}),(0,u.jsx)(o,{...e,isOpen:t,onOpenChange:n})]})}async function c(e,t){let n=await h(document.body).findByRole(`dialog`);await p.click(h(n).getByRole(`button`,{name:e})),await p.click(await h(document.body).findByRole(`option`,{name:t}))}var l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),l=r(),a(),u=i(),t(),{expect:d,fn:f,userEvent:p,waitFor:m,within:h}=__STORYBOOK_MODULE_TEST__,g={title:`App/LogDaySheet`,component:o,parameters:{layout:`fullscreen`},args:{isOpen:!1,onOpenChange:f(),today:`2026-12-09`,logged:[],onSave:f(),onClear:f()},render:e=>(0,u.jsx)(s,{...e})},_={play:async({canvasElement:e,args:t})=>{await p.click(h(e).getByRole(`button`,{name:`Log a day`}));let n=await h(document.body).findByRole(`dialog`,{name:`Log a day`});await c(/Day/,`20`),await p.click(h(n).getByRole(`button`,{name:`Save`})),await d(h(n).getByText(`That date has not happened yet`)).toBeVisible(),await d(t.onSave).not.toHaveBeenCalled(),await c(/Day/,`8`),await p.click(h(n).getByRole(`radio`,{name:`Heavy`})),await d(h(n).queryByRole(`checkbox`,{name:/first day of a period/})).toBeNull(),await c(/When did this period start/,`3 days before`),await p.click(h(n).getByRole(`button`,{name:`Save`})),await d(t.onSave).toHaveBeenCalledWith({date:`2026-12-08`,flow:`heavy`},3),await m(()=>d(h(document.body).queryByRole(`dialog`)).toBeNull()),await p.click(h(e).getByRole(`button`,{name:`Log a day`}));let r=await h(document.body).findByRole(`dialog`,{name:`Log a day`});await p.click(h(r).getByRole(`radio`,{name:`No bleeding`})),await p.click(h(r).getByRole(`button`,{name:`Save`})),await d(t.onClear).toHaveBeenCalledWith(`2026-12-09`)}},v={args:{logged:[{date:`2026-12-07`,flow:`heavy`}]},play:async({canvasElement:e,args:t})=>{await p.click(h(e).getByRole(`button`,{name:`Log a day`}));let n=await h(document.body).findByRole(`dialog`,{name:`Log a day`});await d(h(n).queryByText(`When did this period start?`)).toBeNull(),await p.click(h(n).getByRole(`button`,{name:`Save`})),await d(t.onSave).toHaveBeenCalledWith({date:`2026-12-09`,flow:`medium`},0)}},y=[`Default`,`Variants`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Log a day" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Log a day" });

    await pick(/Day/, "20");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    await expect(within(dialog).getByText("That date has not happened yet")).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();

    await pick(/Day/, "8");
    await userEvent.click(within(dialog).getByRole("radio", { name: "Heavy" }));
    // There is no "first day of a period" box: the start is worked out from the days that have flow.
    await expect(
      within(dialog).queryByRole("checkbox", { name: /first day of a period/ }),
    ).toBeNull();
    await pick(/When did this period start/, "3 days before");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith({ date: "2026-12-08", flow: "heavy" }, 3);
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());

    await userEvent.click(within(canvasElement).getByRole("button", { name: "Log a day" }));
    const again = await within(document.body).findByRole("dialog", { name: "Log a day" });
    await userEvent.click(within(again).getByRole("radio", { name: "No bleeding" }));
    await userEvent.click(within(again).getByRole("button", { name: "Save" }));
    await expect(args.onClear).toHaveBeenCalledWith("2026-12-09");
  },
}`,..._.parameters?.docs?.source},description:{story:`Opens with today and a medium flow. A day in the future is refused. Saving a heavy day that was the first
of a period hands back the entry with how many days before it the period started, and "No bleeding" clears a day. The sheet closes after saving.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: { logged: [{ date: "2026-12-07", flow: "heavy" }] },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Log a day" }));
    const dialog = await within(document.body).findByRole("dialog", { name: "Log a day" });
    await expect(within(dialog).queryByText("When did this period start?")).toBeNull();
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith({ date: "2026-12-09", flow: "medium" }, 0);
  },
}`,...v.parameters?.docs?.source},description:{story:`A day next to days she already logged is part of that period, so the sheet does not ask when the period started:
it fills in what is between on its own.`,...v.parameters?.docs?.description}}}})))()}b();export{_ as Default,v as Variants,y as __namedExportsOrder,g as default};