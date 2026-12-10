import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./button-xs_Qz9pn.js";import{n as s,t as c}from"./account-section-Byok9LIj.js";var l,u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),a(),l=r(),s(),u=i(),t(),{expect:d,fn:f,userEvent:p,within:m}=__STORYBOOK_MODULE_TEST__,h={title:`Settings/AccountSection`,component:c,args:{availability:`ready`,status:`signed-out`,email:null,failure:null,online:!0,sync:`syncing`,pending:0,syncFailed:!1,onSignIn:f(),onSignOut:f(),onChoose:f()},decorators:[e=>(0,u.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,u.jsx)(e,{})})]},g={play:async({canvasElement:e,args:t})=>{let n=m(e);await d(n.getByText(/Signing in is optional/)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Sign in with Google`})),await d(t.onSignIn).toHaveBeenCalledTimes(1)}},_=[{label:`Signed in`,props:{status:`signed-in`,email:`asha@example.com`}},{label:`Not set up`,props:{availability:`not-set-up`}},{label:`Offline`,props:{online:!1}},{label:`Blocked`,props:{failure:`popup-blocked`}},{label:`Saving`,props:{status:`signed-in`,email:`asha@example.com`,pending:2}},{label:`Not saved`,props:{status:`signed-in`,email:`asha@example.com`,syncFailed:!0}},{label:`Choose`,props:{status:`signed-in`,email:`asha@example.com`,sync:`needs-choice`}}],v={render:function(e){let[t,n]=(0,l.useState)(0);return(0,u.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,u.jsx)(`div`,{className:`flex flex-wrap gap-2`,children:_.map((e,t)=>(0,u.jsx)(o,{size:`sm`,color:`secondary`,onPress:()=>n(t),children:e.label},e.label))}),(0,u.jsx)(c,{...e,..._[t]?.props})]})},play:async({canvasElement:e,args:t})=>{let n=m(e);await p.click(n.getByRole(`button`,{name:`Signed in`})),await d(n.getByText(`Signed in as asha@example.com.`)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Sign out`})),await d(t.onSignOut).toHaveBeenCalledTimes(1),await p.click(n.getByRole(`button`,{name:`Not set up`})),await d(n.getByText(/not set up in this copy/)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Offline`})),await d(n.getByText(/You are offline/)).toBeVisible(),await d(n.getByRole(`button`,{name:`Sign in with Google`})).toBeDisabled(),await p.click(n.getByRole(`button`,{name:`Blocked`})),await d(n.getByText(/Allow pop-ups/)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Saving`})),await d(n.getByText(/Saving to your account/)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Not saved`})),await d(n.getByText(/could not be saved/)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Choose`})),await p.click(n.getByRole(`button`,{name:`Combine them`})),await d(t.onChoose).toHaveBeenLastCalledWith(`combine`),await p.click(n.getByRole(`button`,{name:`Use my account's data`})),await p.click(n.getByRole(`button`,{name:`Cancel`})),await d(t.onChoose).toHaveBeenCalledTimes(1),await p.click(n.getByRole(`button`,{name:`Use my account's data`})),await p.click(n.getByRole(`button`,{name:`Yes, replace this device's data`})),await d(t.onChoose).toHaveBeenLastCalledWith(`account`)}},y=[`Default`,`Variants`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Signing in is optional/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sign in with Google" }));
    await expect(args.onSignIn).toHaveBeenCalledTimes(1);
  },
}`,...g.parameters?.docs?.source},description:{story:`Signed out: one button, and it says plainly that signing in is optional and nothing is uploaded yet.`,...g.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: function Render(args) {
    const [index, setIndex] = useState(0);
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {STATES.map((state, i) => (
            <Button key={state.label} size="sm" color="secondary" onPress={() => setIndex(i)}>
              {state.label}
            </Button>
          ))}
        </div>
        <AccountSection {...args} {...STATES[index]?.props} />
      </div>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Signed in" }));
    await expect(canvas.getByText("Signed in as asha@example.com.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Sign out" }));
    await expect(args.onSignOut).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Not set up" }));
    await expect(canvas.getByText(/not set up in this copy/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Offline" }));
    await expect(canvas.getByText(/You are offline/)).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Sign in with Google" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Blocked" }));
    await expect(canvas.getByText(/Allow pop-ups/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Saving" }));
    await expect(canvas.getByText(/Saving to your account/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Not saved" }));
    await expect(canvas.getByText(/could not be saved/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Choose" }));
    await userEvent.click(canvas.getByRole("button", { name: "Combine them" }));
    await expect(args.onChoose).toHaveBeenLastCalledWith("combine");
    // Replacing the device's data asks once more, and "Cancel" backs out without choosing.
    await userEvent.click(canvas.getByRole("button", { name: "Use my account's data" }));
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(args.onChoose).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Use my account's data" }));
    await userEvent.click(canvas.getByRole("button", { name: "Yes, replace this device's data" }));
    await expect(args.onChoose).toHaveBeenLastCalledWith("account");
  },
}`,...v.parameters?.docs?.source},description:{story:`The other states, one at a time: signed in, no project set up, offline, a blocked sign-in window, saving, a change that
was not saved, and the choice between the device's data and the account's. They are
shown one at a time because each one is a landmark with the same name, and a page should not have two.`,...v.parameters?.docs?.description}}}})))()}b();export{g as Default,v as Variants,y as __namedExportsOrder,h as default};