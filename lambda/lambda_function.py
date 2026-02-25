import json
import requests

# Constants for HTTP Status Codes
HTTP_STATUS_OK = 200
HTTP_STATUS_BAD_REQUEST = 400
HTTP_STATUS_INTERNAL_SERVER_ERROR = 500

# Constants for Error Messages
ERROR_MSG_INVALID_URL = 'Bad Request: A valid URL is required.'
ERROR_MSG_INVALID_JSON = 'Bad Request: Invalid JSON payload.'
ERROR_MSG_INTERNAL_ERROR = 'Internal Server Error: Could not process the URL.'

# Configuration Constants
REQUEST_TIMEOUT_SECONDS = 10
SUPPORTED_URL_SCHEME = 'http'

def lambda_handler(event, context):
    """
    Handles the incoming request to clean a social media URL by removing tracking parameters.
    Returns 200 on success, 400 on bad input, and 500 on internal server errors.
    """
    try:
        # Parse the incoming JSON body depending on how API Gateway passes it
        body = event.get('body', {})
        if isinstance(body, str):
            data = json.loads(body)
        else:
            data = body
            
        url_to_process = data.get('url')
        
        # Validate that the URL was provided properly
        if not url_to_process or not isinstance(url_to_process, str) or not url_to_process.startswith(SUPPORTED_URL_SCHEME):
            return {
                'statusCode': HTTP_STATUS_BAD_REQUEST,
                'body': json.dumps({'error': ERROR_MSG_INVALID_URL})
            }

        # Process the URL to find its final destination and remove tracking data
        clean_url = process_url(url_to_process)

        # Return the processed clean URL
        return {
            'statusCode': HTTP_STATUS_OK,
            'body': json.dumps({'url': clean_url})
        }

    except json.JSONDecodeError:
        print("Error decoding JSON from body")
        return {
            'statusCode': HTTP_STATUS_BAD_REQUEST,
            'body': json.dumps({'error': ERROR_MSG_INVALID_JSON})
        }
    except Exception as e:
        print(f"Internal Server Error: {str(e)}")
        return {
            'statusCode': HTTP_STATUS_INTERNAL_SERVER_ERROR,
            'body': json.dumps({'error': ERROR_MSG_INTERNAL_ERROR})
        }

def process_url(url):
    """
    Fetches the final destination of a given URL, handling any redirects.
    Removes all query string parameters to return a clean URL.
    """
    response = requests.get(url=url, timeout=REQUEST_TIMEOUT_SECONDS)
    
    if response.history:
        print("Request was redirected.")
        for resp in response.history:
            print(f"{resp.status_code} {resp.url}")
        print(f"Final destination: {response.status_code} {response.url}")
    else:
        print("Request was not redirected.")

    # Remove query string parameters (the tracking portion) to return a clean URL
    return response.url.split('?')[0]
