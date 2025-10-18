import api from '../../api/client'

export default function FeedbackForm() {
	async function onSubmit(e) {
		e.preventDefault()
		const form = new FormData(e.currentTarget)
		const payload = { feedbackText: form.get('feedbackText'), rating: Number(form.get('rating')) }
		try {
			await api.post('/feedback', payload)
			alert('Thanks for your feedback!')
			e.currentTarget.reset()
		} catch (e) {
			alert(e?.response?.data?.message || 'Failed to submit')
		}
	}
	return (
		<form onSubmit={onSubmit} className="max-w-md space-y-3">
			<textarea name="feedbackText" placeholder="Your feedback" className="w-full border p-2 rounded" required />
			<select name="rating" className="w-full border p-2 rounded" defaultValue="5">
				<option value="1">1</option>
				<option value="2">2</option>
				<option value="3">3</option>
				<option value="4">4</option>
				<option value="5">5</option>
			</select>
			<button className="bg-blue-600 text-white px-3 py-1 rounded">Submit</button>
		</form>
	)
}
