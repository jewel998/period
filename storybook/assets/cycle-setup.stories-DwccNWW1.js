import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{d as t,f as n,u as r}from"./iframe-BDlR2zkW.js";import{n as i,t as a}from"./runtime-BBPpYFU7.js";import{t as o}from"./react-Dl6wxFMh.js";import{t as s}from"./jsx-runtime-DclU3Yl9.js";import{n as c,r as l}from"./local-date-bbUEbhv4.js";import{C as u,D as d}from"./cycle-limits-DcnAJJ7Y.js";import{n as f,t as p}from"./check-cycle-profile-eZiErti-.js";import{n as m,t as h}from"./default-profile-XPGroHIh.js";import{n as g,t as _}from"./page-heading-ZD4cHzcH.js";import{n as v,t as y}from"./button-xs_Qz9pn.js";import{n as b,t as x}from"./range-stepper-RnlOdU3-.js";import{n as S,t as C}from"./select-BgjnO9gD.js";import{r as w,t as T}from"./date-parts-BRmjPN3_.js";import{n as E,t as D}from"./date-selects-T2bP7kge.js";import{n as O,t as k}from"./pick-option-M0hMAfjW.js";import{n as A,t as j}from"./stepper-BuPk79UX.js";function M({today:e,onSave:t}){let{_:i}=n(),a=h(),[o,s]=(0,N.useState)(null),[l,d]=(0,N.useState)(a.cycle),[f,m]=(0,N.useState)(a.period),[g,v]=(0,N.useState)(F),b=(0,N.useRef)(null),S=Number(e.slice(0,4)),w=[S,S-1],E=!!(g.day||g.month||g.year),O=T(g),k=E?O?O>e?i({id:`27QbJN`}):c(e,O)>365?i({id:`scyzKU`}):void 0:i({id:`0hRsZA`}):void 0;function A(){if(o===null||k)return;let e=o===`unknown`?{...a,regularity:`unknown`}:{...a,cycle:l,period:f,regularity:o};p(e).length>0||t(e,E?O:null)}return(0,P.jsxs)(`div`,{className:`flex flex-col gap-5`,children:[(0,P.jsxs)(`header`,{className:`flex flex-col gap-2`,children:[(0,P.jsx)(_,{ref:b,children:(0,P.jsx)(r,{id:`unLbMW`})}),(0,P.jsx)(`p`,{className:`text-md text-tertiary`,children:(0,P.jsx)(r,{id:`KD1Pmw`})})]}),(0,P.jsx)(j,{label:i({id:`-k5sI4`}),finishLabel:i({id:`tfDRzk`}),isFinishDisabled:o===null||k!==void 0,onFinish:A,steps:[{id:`regularity`,title:i({id:`UdZhjD`}),canContinue:o!==null,content:(0,P.jsx)(C,{label:i({id:`UdZhjD`}),placeholder:i({id:`g31CVU`}),value:o,onChange:s,options:[{id:`regular`,label:i({id:`kEjpYH`})},{id:`varies`,label:i({id:`tbPrZe`})},{id:`unknown`,label:i({id:`uCFXOX`})}]})},{id:`numbers`,title:i({id:`gGVhUs`}),content:o===`unknown`?(0,P.jsx)(`p`,{className:`text-md text-tertiary`,children:(0,P.jsx)(r,{id:`sjSUD_`})}):(0,P.jsxs)(P.Fragment,{children:[(0,P.jsx)(x,{label:i({id:`ONmMip`}),value:l,onChange:d,min:u.cycle.min,max:u.cycle.max}),(0,P.jsx)(x,{label:i({id:`MkD7JW`}),value:f,onChange:m,min:u.period.min,max:u.period.max})]})},{id:`last`,title:i({id:`ucS8C0`}),content:(0,P.jsxs)(`fieldset`,{className:`flex flex-col gap-1.5`,children:[(0,P.jsx)(`legend`,{className:`sr-only`,children:(0,P.jsx)(r,{id:`ucS8C0`})}),(0,P.jsx)(D,{value:g,onChange:v,years:w}),(0,P.jsxs)(`div`,{className:`flex items-center justify-between gap-3`,children:[(0,P.jsx)(`p`,{className:`text-sm text-tertiary`,children:(0,P.jsx)(r,{id:`ie6FeS`})}),E&&(0,P.jsx)(y,{type:`button`,size:`sm`,color:`tertiary`,onPress:()=>v(F),children:(0,P.jsx)(r,{id:`xCJdfg`})})]}),k&&(0,P.jsx)(`p`,{role:`alert`,className:`text-sm font-medium text-error-primary`,children:k})]})}]})]})}var N,P,F;function I(){return(I=e((()=>{t(),v(),S(),d(),f(),m(),l(),b(),A(),N=o(),E(),g(),w(),P=s(),F={day:``,month:``,year:``}})))()}async function L(e,t,n){await V.click(e.getByRole(`button`,{name:t})),await V.click(H(document.body).getByRole(`option`,{name:n}))}var R,z,B,V,H,U,W,G;function K(){return(K=e((()=>{a(),k(),I(),R=s(),i(),{expect:z,fn:B,userEvent:V,within:H}=__STORYBOOK_MODULE_TEST__,U={title:`Setup/CycleSetup`,component:M,args:{today:`2026-12-09`,onSave:B()},decorators:[e=>(0,R.jsx)(`main`,{className:`mx-auto min-h-dvh max-w-md p-4`,children:(0,R.jsx)(e,{})})]},W={play:async({canvasElement:e,args:t})=>{let n=H(e),r=()=>V.click(n.getByRole(`button`,{name:`Next`}));await z(n.getByRole(`button`,{name:`Next`})).toBeDisabled(),await O(e,`How regular is your cycle?`,`I don't know`),await r(),await z(n.queryByRole(`textbox`,{name:`Usual`})).toBeNull(),await V.click(n.getByRole(`button`,{name:`Back`})),await O(e,`How regular is your cycle?`,`It varies a lot`),await r(),await z(n.getAllByRole(`textbox`,{name:`Usual`})).toHaveLength(2);let i=n.getAllByRole(`textbox`,{name:`Usual`})[0];await V.click(n.getAllByRole(`button`,{name:`Increase Usual`})[0]),await z(i).toHaveValue(`29 days`),await r(),await L(n,/Day/,`20`),await L(n,/Month/,`December`),await L(n,/Year/,`2026`),await z(n.getByText(`That date has not happened yet`)).toBeVisible(),await z(n.getByRole(`button`,{name:`Save`})).toBeDisabled(),await z(t.onSave).not.toHaveBeenCalled(),await L(n,/Day/,`2`),await V.click(n.getByRole(`button`,{name:`Save`})),await z(t.onSave).toHaveBeenCalledTimes(1);let[a,o]=t.onSave.mock.calls[0];await z(a.regularity).toBe(`varies`),await z(a.cycle.usual).toBe(29),await z(o).toBe(`2026-12-02`)}},G=[`Default`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const next = () => userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByRole("button", { name: "Next" })).toBeDisabled();

    await pickOption(canvasElement, "How regular is your cycle?", "I don't know");
    await next();
    await expect(canvas.queryByRole("textbox", { name: "Usual" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Back" }));

    await pickOption(canvasElement, "How regular is your cycle?", "It varies a lot");
    await next();
    await expect(canvas.getAllByRole("textbox", { name: "Usual" })).toHaveLength(2);
    const cycleUsual = canvas.getAllByRole("textbox", { name: "Usual" })[0]!;
    await userEvent.click(canvas.getAllByRole("button", { name: "Increase Usual" })[0]!);
    await expect(cycleUsual).toHaveValue("29 days");
    await next();

    await pick(canvas, /Day/, "20");
    await pick(canvas, /Month/, "December");
    await pick(canvas, /Year/, "2026");
    await expect(canvas.getByText("That date has not happened yet")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save" })).toBeDisabled();
    await expect(args.onSave).not.toHaveBeenCalled();

    await pick(canvas, /Day/, "2");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    const [profile, start] = (args.onSave as ReturnType<typeof fn>).mock.calls[0] as [
      { regularity: string; cycle: { usual: number } },
      string,
    ];
    await expect(profile.regularity).toBe("varies");
    await expect(profile.cycle.usual).toBe(29);
    await expect(start).toBe("2026-12-02");
  },
}`,...W.parameters?.docs?.source},description:{story:`Three steps. Next stays off until she says how regular her cycle is. "I don't know" replaces the numbers with a
note and keeps typical figures, and the other two show a stepper for the days between periods and for the days
of bleeding. The date of the last period is optional, and a date in the future is refused. Saving hands back the
profile and the date.`,...W.parameters?.docs?.description}}}})))()}K();export{W as Default,G as __namedExportsOrder,U as default};