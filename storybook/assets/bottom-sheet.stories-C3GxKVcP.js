import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./select-BgjnO9gD.js";import{n as s,t as c}from"./bottom-sheet-kAwQRjXH.js";function l(){let[e,t]=(0,u.useState)(!1),[n,r]=(0,u.useState)(null);return(0,d.jsxs)(`div`,{className:`p-6`,children:[(0,d.jsx)(`button`,{type:`button`,onClick:()=>t(!0),className:`min-h-11 rounded-lg px-4 ring-1 ring-primary`,children:`Open the sheet`}),(0,d.jsxs)(c,{isOpen:e,onOpenChange:t,title:`Log today`,closeLabel:`Close`,children:[(0,d.jsx)(`p`,{className:`text-md text-secondary`,children:`What goes in the sheet.`}),(0,d.jsx)(o,{label:`Month`,placeholder:`Select`,options:[{id:`1`,label:`January`},{id:`2`,label:`February`}],value:n,onChange:r})]})]})}var u,d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),u=r(),a(),s(),d=i(),t(),{expect:f,userEvent:p,waitFor:m,within:h}=__STORYBOOK_MODULE_TEST__,g={title:`Components/BottomSheet`,component:c,args:{isOpen:!1,onOpenChange:()=>{},title:`Log today`,closeLabel:`Close`,children:null},parameters:{layout:`fullscreen`},render:()=>(0,d.jsx)(l,{})},_={play:async({canvasElement:e})=>{let t=h(e).getByRole(`button`,{name:`Open the sheet`});await p.click(t);let n=await h(document.body).findByRole(`dialog`,{name:`Log today`});await f(n).toBeVisible(),await p.click(h(n).getByRole(`button`,{name:/Month/})),await p.click(await h(document.body).findByRole(`option`,{name:`February`})),await f(h(n).getByRole(`button`,{name:/Month/})).toHaveTextContent(`February`),await f(n).toBeVisible(),await p.click(h(n).getByRole(`button`,{name:`Close`})),await m(()=>f(t).toHaveFocus())}},v=[`Default`],_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
    play: async ({ canvasElement }) => {
        const opener = within(canvasElement).getByRole("button", { name: "Open the sheet" });
        await userEvent.click(opener);
        const dialog = await within(document.body).findByRole("dialog", { name: "Log today" });
        await expect(dialog).toBeVisible();

        await userEvent.click(within(dialog).getByRole("button", { name: /Month/ }));
        await userEvent.click(await within(document.body).findByRole("option", { name: "February" }));
        await expect(within(dialog).getByRole("button", { name: /Month/ })).toHaveTextContent("February");
        await expect(dialog).toBeVisible();

        await userEvent.click(within(dialog).getByRole("button", { name: "Close" }));
        await waitFor(() => expect(opener).toHaveFocus());
    },
}`,..._.parameters?.docs?.source},description:{story:`Open it, read its title, choose from a list inside it (the sheet must stay open), then close it with the
button, and focus returns to what opened it. It can also be dragged down to close.`,..._.parameters?.docs?.description}}}})))()}y();export{_ as Default,v as __namedExportsOrder,g as default};