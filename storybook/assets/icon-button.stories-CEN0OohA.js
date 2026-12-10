import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{i,r as a}from"./icon-6PvSd4zV.js";import{n as o,t as s}from"./icon-button-C1KFcuIQ.js";var c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),i(),o(),c=r(),t(),{expect:l,fn:u,userEvent:d,within:f}=__STORYBOOK_MODULE_TEST__,p={title:`UI/IconButton`,component:s,parameters:{layout:`centered`},argTypes:{icon:{control:`select`,options:Object.keys(a)},variant:{control:`inline-radio`,options:[`plain`,`solid`]}},args:{icon:`plus`,label:`Add a friend`,variant:`plain`,onPress:u()}},m={play:async({canvasElement:e,args:t})=>{let n=f(e).getByRole(`button`,{name:`Add a friend`}),r=n.getBoundingClientRect();await l(r.width).toBeGreaterThanOrEqual(44),await l(r.height).toBeGreaterThanOrEqual(44),await d.click(n),await l(t.onPress).toHaveBeenCalledTimes(1),n.focus(),await d.keyboard(`{Enter}`),await l(t.onPress).toHaveBeenCalledTimes(2)}},h={render:()=>(0,c.jsxs)(`div`,{className:`flex flex-col gap-3`,children:[(0,c.jsxs)(`div`,{className:`flex gap-2`,children:[(0,c.jsx)(s,{icon:`x`,label:`It has not come yet`}),(0,c.jsx)(s,{icon:`edit`,label:`It started another day`}),(0,c.jsx)(s,{icon:`plus`,label:`Add a friend`})]}),(0,c.jsxs)(`div`,{className:`flex gap-2`,children:[(0,c.jsx)(s,{icon:`check`,label:`Yes, it started on 3 December`,variant:`solid`}),(0,c.jsx)(s,{icon:`send`,label:`Send the invite`,variant:`solid`})]}),(0,c.jsxs)(`div`,{className:`flex gap-2`,children:[(0,c.jsx)(s,{icon:`plus`,label:`Add a friend, unavailable`,isDisabled:!0}),(0,c.jsx)(s,{icon:`check`,label:`Confirm, unavailable`,variant:`solid`,isDisabled:!0})]})]})},g=[`Default`,`Variants`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", { name: "Add a friend" });
    const rect = button.getBoundingClientRect();
    await expect(rect.width).toBeGreaterThanOrEqual(44);
    await expect(rect.height).toBeGreaterThanOrEqual(44);
    await userEvent.click(button);
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledTimes(2);
  },
}`,...m.parameters?.docs?.source},description:{story:`Press it with a click or the keyboard. Every icon button is at least 44 by 44 pixels.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <IconButton icon="x" label="It has not come yet" />
        <IconButton icon="edit" label="It started another day" />
        <IconButton icon="plus" label="Add a friend" />
      </div>
      <div className="flex gap-2">
        <IconButton icon="check" label="Yes, it started on 3 December" variant="solid" />
        <IconButton icon="send" label="Send the invite" variant="solid" />
      </div>
      <div className="flex gap-2">
        <IconButton icon="plus" label="Add a friend, unavailable" isDisabled />
        <IconButton icon="check" label="Confirm, unavailable" variant="solid" isDisabled />
      </div>
    </div>
  ),
}`,...h.parameters?.docs?.source},description:{story:`Plain, solid and disabled, with a few of the icons.`,...h.parameters?.docs?.description}}}})))()}_();export{m as Default,h as Variants,g as __namedExportsOrder,p as default};