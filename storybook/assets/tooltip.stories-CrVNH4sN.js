import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./tooltip-CBjkjuiM.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),i(),o=r(),t(),{expect:s,userEvent:c,within:l}=__STORYBOOK_MODULE_TEST__,u={title:`UI/Tooltip`,component:a,args:{text:`Low: not much history yet, or it varies a lot.`,tap:!0,children:null},argTypes:{tap:{control:`boolean`},text:{control:`text`}},decorators:[e=>(0,o.jsx)(`div`,{className:`flex justify-between p-4 pt-24`,children:(0,o.jsx)(e,{})})],render:e=>(0,o.jsx)(a,{...e,className:`inline-flex`,children:e=>(0,o.jsx)(`button`,{type:`button`,"aria-label":`About this forecast`,"aria-describedby":e,className:`min-h-11 min-w-11 rounded-full bg-secondary`,children:(0,o.jsx)(`span`,{"aria-hidden":`true`,children:`?`})})})},d={play:async({canvasElement:e,args:t})=>{let n=l(e),r=l(document.body),i=n.getByRole(`button`,{name:`About this forecast`});await c.hover(i);let a=await r.findByRole(`tooltip`);await s(a).toHaveTextContent(t.text),await s(i).toHaveAccessibleDescription(t.text),await s(a.querySelector(`[data-slot="tooltip-arrow"]`)).not.toBeNull(),await c.keyboard(`{Escape}`),await s(r.queryByRole(`tooltip`)).toBeNull(),await c.unhover(i)}},f=[`Default`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    const trigger = canvas.getByRole("button", { name: "About this forecast" });
    await userEvent.hover(trigger);
    // It is drawn on the page, outside the story, so no container can cut it off, and it describes the button.
    const tip = await page.findByRole("tooltip");
    await expect(tip).toHaveTextContent(args.text);
    await expect(trigger).toHaveAccessibleDescription(args.text);
    // The arrow is part of it.
    await expect(tip.querySelector('[data-slot="tooltip-arrow"]')).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect(page.queryByRole("tooltip")).toBeNull();
    await userEvent.unhover(trigger);
  },
}`,...d.parameters?.docs?.source},description:{story:`The one tooltip of the app: a label with an arrow above what it explains. It opens for a mouse over it and for
keyboard focus, and with \`tap\` also when it is tapped, and Escape or a tap elsewhere closes it. Beside the screen's
edge it moves in and its arrow keeps pointing at the control.`,...d.parameters?.docs?.description}}}})))()}p();export{d as Default,f as __namedExportsOrder,u as default};