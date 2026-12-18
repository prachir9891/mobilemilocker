export class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode
    this.ok = statusCode < 400
    this.message = message
    this.data = data
  }
}
