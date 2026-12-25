export function apiError(error:any):string {
 return typeof error?.error?.message==='string'?error.error.message:'Could not reach the API. Please check that the backend is running and try again.';
}
