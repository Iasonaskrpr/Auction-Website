

export default function UserInfoPage({params}: {params: {username: string}}) {
  return <h1>View Page for the user: {params.username}</h1>
}
