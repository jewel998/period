import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./share-card-3fOeZpBR.js";var s,c,l,u,d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{n(),s=r(),a(),c=i(),t(),{expect:l,fn:u,userEvent:d,waitFor:f,within:p}=__STORYBOOK_MODULE_TEST__,m={title:`People/ShareCard`,component:o,args:{name:`Ben`,status:`active`,scopes:[`period-window`,`phase`],onScopes:u(async e=>null),onPause:u(),onResume:u(),onStop:u()},argTypes:{status:{control:`select`,options:[`pending`,`active`,`paused`]}},decorators:[e=>(0,c.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,c.jsx)(e,{})})],render:function(e){let[t,n]=(0,s.useState)(e.scopes);return(0,c.jsx)(o,{...e,scopes:t,onScopes:t=>(n(t),e.onScopes(t))})}},h={play:async({canvasElement:e,args:t})=>{let n=p(e);await d.click(n.getByRole(`checkbox`,{name:`When my period is likely`})),await l(t.onScopes).toHaveBeenLastCalledWith([]),await d.click(n.getByRole(`checkbox`,{name:`Where I am in my cycle`})),await l(t.onScopes).toHaveBeenLastCalledWith([`period-window`,`phase`]),await d.click(n.getByRole(`checkbox`,{name:`My fertile days`})),await l(t.onScopes).toHaveBeenLastCalledWith([`period-window`,`phase`,`fertility-window`]),await d.click(n.getByRole(`button`,{name:`Pause`})),await l(t.onPause).toHaveBeenCalledTimes(1),await d.click(n.getByRole(`button`,{name:`Stop sharing`})),await l(t.onStop).toHaveBeenCalledTimes(1)}},g={args:{scopes:[`period-window`],onScopes:u(async e=>`That did not go through.`)},render:e=>(0,c.jsx)(o,{...e}),play:async({canvasElement:e,args:t})=>{let n=p(e),r=n.getByRole(`checkbox`,{name:`My fertile days`});await d.click(r),await l(t.onScopes).toHaveBeenLastCalledWith([`period-window`,`fertility-window`]),await l(await n.findByRole(`alert`)).toHaveTextContent(`That did not go through.`),await f(()=>l(r).not.toBeChecked())}},_={render:e=>(0,c.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,c.jsx)(o,{...e,name:`Asha's mother`,status:`pending`,scopes:[]}),(0,c.jsx)(o,{...e,name:`Ben`,status:`paused`})]}),play:async({canvasElement:e,args:t})=>{let n=p(e);await l(n.getByText(`Waiting for them to accept`)).toBeVisible(),await d.click(n.getByRole(`button`,{name:`Cancel the invite`})),await l(t.onStop).toHaveBeenCalledTimes(1),await d.click(n.getByRole(`button`,{name:`Resume`})),await l(t.onResume).toHaveBeenCalledTimes(1)}},v=[`Default`,`Refused`,`Variants`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "When my period is likely" }));
    await expect(args.onScopes).toHaveBeenLastCalledWith([]);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Where I am in my cycle" }));
    await expect(args.onScopes).toHaveBeenLastCalledWith(["period-window", "phase"]);
    await userEvent.click(canvas.getByRole("checkbox", { name: "My fertile days" }));
    await expect(args.onScopes).toHaveBeenLastCalledWith([
      "period-window",
      "phase",
      "fertility-window",
    ]);
    await userEvent.click(canvas.getByRole("button", { name: "Pause" }));
    await expect(args.onPause).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Stop sharing" }));
    await expect(args.onStop).toHaveBeenCalledTimes(1);
  },
}`,...h.parameters?.docs?.source},description:{story:`What Ben can see, as switches. Turning off the period window turns off the phase with it, because the phase needs
it, and turning the phase on turns the period window on. Pause and stop are one press each.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    scopes: ["period-window"],
    onScopes: fn(async (_scopes: Scope[]): Promise<string | null> => "That did not go through."),
  },
  render: (args) => <ShareCard {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const fertile = canvas.getByRole("checkbox", { name: "My fertile days" });
    await userEvent.click(fertile);
    await expect(args.onScopes).toHaveBeenLastCalledWith(["period-window", "fertility-window"]);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("That did not go through.");
    await waitFor(() => expect(fertile).not.toBeChecked());
  },
}`,...g.parameters?.docs?.source},description:{story:`Her fertile days are one more switch: ticking it asks for nothing and the box is ticked at once. A change the account
refuses puts the box back and says why in a sentence, so it never springs back with no word.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  render: (args) => (
    <div className="flex flex-col gap-4">
      <ShareCard {...args} name="Asha's mother" status="pending" scopes={[]} />
      <ShareCard {...args} name="Ben" status="paused" />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Waiting for them to accept")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel the invite" }));
    await expect(args.onStop).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Resume" }));
    await expect(args.onResume).toHaveBeenCalledTimes(1);
  },
}`,..._.parameters?.docs?.source},description:{story:`An invite nobody has used can be cancelled, and a paused share can be resumed.`,..._.parameters?.docs?.description}}}})))()}y();export{h as Default,g as Refused,_ as Variants,v as __namedExportsOrder,m as default};