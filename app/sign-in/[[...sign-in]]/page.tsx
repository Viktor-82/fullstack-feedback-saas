// import { SignIn } from '@clerk/nextjs'
//
// export default function Page() {
//     return <SignIn />
// }


import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
    return (
        <div className="
        min-h-screen
        flex items-center
         justify-center">
            <SignIn
                // appearance={{
                //     layout: {
                //         // socialButtonsPlacement: 'none' // Убирает кнопки Google
                //     },
                //     elements: {
                //         // header: 'hidden'
                //     }
                // }}
            />
        </div>
    )
}
