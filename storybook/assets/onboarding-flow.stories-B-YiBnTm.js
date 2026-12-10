import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{d as t,f as n,u as r}from"./iframe-BDlR2zkW.js";import{n as i,t as a}from"./runtime-BBPpYFU7.js";import{t as o}from"./react-Dl6wxFMh.js";import{t as s}from"./jsx-runtime-DclU3Yl9.js";import{o as c}from"./avatars-BqAyZYcC.js";import{n as l,r as u}from"./profile-rules-I2fxYbLo.js";import{n as d,t as f}from"./page-heading-ZD4cHzcH.js";import{n as p,t as m}from"./button-xs_Qz9pn.js";import{n as h,t as g}from"./select-BgjnO9gD.js";import{n as _,t as v}from"./text-field-BdI3He0L.js";import{r as y,t as b}from"./date-parts-BRmjPN3_.js";import{n as x,t as S}from"./date-selects-T2bP7kge.js";import{n as C,t as w}from"./age-d4fZmfld.js";import{n as T,t as E}from"./pick-option-M0hMAfjW.js";import{n as D,t as O}from"./avatar-picker-qaowC0y8.js";function k({today:e,initial:t,onNext:i,onTooYoung:a}){let{_:o}=n(),[s,c]=(0,A.useState)(t?.displayName??``),[l,d]=(0,A.useState)(t?{day:String(Number(t.birthday.slice(8))),month:String(Number(t.birthday.slice(5,7))),year:String(Number(t.birthday.slice(0,4)))}:{day:``,month:``,year:``}),[f,p]=(0,A.useState)(t?t.tracksCycle?`yes`:`no`:null),[h,_]=(0,A.useState)(!1),y=Number(e.slice(0,4)),x=Number(e.slice(5,7)),C=b(l),T=s.trim(),E=T.length===0?o({id:`BVek3C`}):void 0,D=C?C>e?o({id:`27QbJN`}):void 0:o({id:`QOB8K5`}),O=f===null?o({id:`g31CVU`}):void 0,k=w({year:y,month:x});function M(t){t.preventDefault(),_(!0),E||D||O||!C||f===null||(u(C,e)?i({displayName:T,birthday:C,tracksCycle:f===`yes`}):a())}return(0,j.jsxs)(`form`,{onSubmit:M,noValidate:!0,className:`flex flex-col gap-5`,children:[(0,j.jsx)(v,{label:o({id:`q8yluz`}),hint:o({id:`Uj7nKm`,values:{DISPLAY_NAME_MAX:40}}),value:s,onChange:c,maxLength:40,autoComplete:`given-name`,isRequired:!0,error:h?E:void 0}),(0,j.jsxs)(`fieldset`,{className:`flex flex-col gap-1.5`,children:[(0,j.jsx)(`legend`,{className:`mb-1.5 text-sm font-medium text-secondary`,children:(0,j.jsx)(r,{id:`Z0UbVO`})}),(0,j.jsx)(S,{value:l,onChange:d,years:k}),(0,j.jsx)(`p`,{className:`text-sm text-tertiary`,children:(0,j.jsx)(r,{id:`mbcbru`})}),h&&D&&(0,j.jsx)(`p`,{role:`alert`,className:`text-sm font-medium text-error-primary`,children:D})]}),(0,j.jsxs)(`div`,{className:`flex flex-col gap-1.5`,children:[(0,j.jsx)(g,{label:o({id:`QkaA5L`}),placeholder:o({id:`fK15HT`}),value:f,onChange:p,options:[{id:`yes`,label:o({id:`dw_tdb`})},{id:`no`,label:o({id:`DhURA-`})}]}),(0,j.jsx)(`p`,{className:`text-sm text-tertiary`,children:(0,j.jsx)(r,{id:`FzOvhe`})}),h&&O&&(0,j.jsx)(`p`,{role:`alert`,className:`text-sm font-medium text-error-primary`,children:O})]}),(0,j.jsx)(m,{type:`submit`,size:`lg`,children:(0,j.jsx)(r,{id:`xGVfLh`})})]})}var A,j;function M(){return(M=e((()=>{t(),p(),h(),_(),c(),l(),A=o(),x(),y(),C(),j=s()})))()}function N({today:e,onFinish:t,onTooYoung:n}){let[i,a]=(0,P.useState)(`profile`),[o,s]=(0,P.useState)(null),[c,l]=(0,P.useState)(null),u=(0,P.useRef)(null),d=e=>{a(e),u.current?.focus()};return(0,F.jsxs)(`div`,{className:`flex flex-col gap-5`,children:[(0,F.jsxs)(`header`,{className:`flex flex-col gap-2`,children:[(0,F.jsx)(`p`,{className:`label-caps text-tertiary`,children:i===`profile`?(0,F.jsx)(r,{id:`UeE73Z`}):(0,F.jsx)(r,{id:`f37lHB`})}),(0,F.jsx)(f,{ref:u,children:i===`profile`?(0,F.jsx)(r,{id:`2rz0sA`}):(0,F.jsx)(r,{id:`SmeG1L`})})]}),i===`profile`||!o?(0,F.jsx)(k,{today:e,initial:o,onTooYoung:n,onNext:e=>{s(e),d(`avatar`)}}):(0,F.jsx)(O,{initial:c,tracksCycle:o.tracksCycle,onBack:()=>d(`profile`),onDone:e=>{l(e),t({...o,avatar:e})}})]})}var P,F;function I(){return(I=e((()=>{t(),P=o(),D(),d(),M(),F=s()})))()}async function L(e,t,n){await V.click(e.getByRole(`button`,{name:t})),await V.click(H(document.body).getByRole(`option`,{name:n}))}var R,z,B,V,H,U,W,G;function K(){return(K=e((()=>{a(),E(),I(),R=s(),i(),{expect:z,fn:B,userEvent:V,within:H}=__STORYBOOK_MODULE_TEST__,U={title:`Onboarding/OnboardingFlow`,component:N,args:{today:`2026-12-09`,onFinish:B(),onTooYoung:B()},decorators:[e=>(0,R.jsx)(`main`,{className:`mx-auto min-h-dvh max-w-md p-4`,children:(0,R.jsx)(e,{})})]},W={play:async({canvasElement:e,args:t})=>{let n=H(e);await z(n.getByRole(`heading`,{level:1,name:`About you`})).toBeVisible(),await V.click(n.getByRole(`button`,{name:`Continue`})),await z(n.getByText(`Enter the name you want people to see`)).toBeVisible(),await z(n.getByText(`Choose your full birthday`)).toBeVisible(),await z(n.getByText(`Choose one`)).toBeVisible(),await V.type(n.getByRole(`textbox`,{name:`Your name`}),`  Asha `),await L(n,/Day/,`20`),await L(n,/Month/,`December`),await L(n,/Year/,`2012`),await T(e,`Do you track a menstrual cycle?`,`No, I only want to track mood`),await V.click(n.getByRole(`button`,{name:`Continue`})),await z(t.onTooYoung).toHaveBeenCalledTimes(1),await L(n,/Year/,`1994`),await V.click(n.getByRole(`button`,{name:`Continue`})),await z(await n.findByRole(`heading`,{level:1,name:`Choose your avatar`})).toHaveFocus(),await V.click(n.getByRole(`radio`,{name:`Pick an animal`})),await V.click(n.getByRole(`radio`,{name:`Panda`})),await V.click(n.getByRole(`button`,{name:`Done`})),await z(t.onFinish).toHaveBeenCalledWith({displayName:`Asha`,birthday:`1994-12-20`,tracksCycle:!1,avatar:{class:`animal`,character:`panda`}})}},G=[`Default`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "About you" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(canvas.getByText("Enter the name you want people to see")).toBeVisible();
    await expect(canvas.getByText("Choose your full birthday")).toBeVisible();
    await expect(canvas.getByText("Choose one")).toBeVisible();

    await userEvent.type(canvas.getByRole("textbox", { name: "Your name" }), "  Asha ");
    await pick(canvas, /Day/, "20");
    await pick(canvas, /Month/, "December");
    await pick(canvas, /Year/, "2012");
    await pickOption(
      canvasElement,
      "Do you track a menstrual cycle?",
      "No, I only want to track mood",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(args.onTooYoung).toHaveBeenCalledTimes(1);

    await pick(canvas, /Year/, "1994");
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }));
    await expect(
      await canvas.findByRole("heading", { level: 1, name: "Choose your avatar" }),
    ).toHaveFocus();

    await userEvent.click(canvas.getByRole("radio", { name: "Pick an animal" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Panda" }));
    await userEvent.click(canvas.getByRole("button", { name: "Done" }));
    await expect(args.onFinish).toHaveBeenCalledWith({
      displayName: "Asha",
      birthday: "1994-12-20",
      tracksCycle: false,
      avatar: { class: "animal", character: "panda" },
    });
  },
}`,...W.parameters?.docs?.source},description:{story:`About you, then your avatar. Continuing with nothing filled in shows an error on each field. A birthday
under 16 is refused and blocks. A valid answer moves on, the second step offers a built face or an
animal, and Done hands back the finished profile. Set \`today\` to see the dates move.`,...W.parameters?.docs?.description}}}})))()}K();export{W as Default,G as __namedExportsOrder,U as default};